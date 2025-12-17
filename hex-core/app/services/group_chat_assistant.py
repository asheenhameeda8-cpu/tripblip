"""AI Assistant service for group chats in hex-core."""
import asyncio
from typing import List, Dict, Any, Optional
from ..core.ai_service import ai_service
from ..services.database_service import DatabaseService
from ..logging_config import get_logger
from ..settings import settings

logger = get_logger("hex-core.group_chat_assistant")


class GroupChatAssistant:
    """AI Assistant for group chat conversations."""
    
    def __init__(self):
        self.db_service = DatabaseService()
        self._initialized = False
    
    async def initialize(self):
        """Initialize the assistant service."""
        try:
            await self.db_service.connect()
            self._initialized = True
            logger.info("Group chat assistant initialized")
        except Exception as e:
            logger.error("Failed to initialize group chat assistant", error=str(e))
            self._initialized = False
    
    async def process_message(
        self,
        group_chat_id: str,
        user_id: str,
        message: str,
        context: Optional[List[Dict[str, str]]] = None
    ) -> Optional[str]:
        """
        Process a group chat message and generate AI response.
        
        Args:
            group_chat_id: ID of the group chat
            user_id: ID of the user sending the message
            message: The message content
            context: Optional conversation context
            
        Returns:
            AI response message or None if unavailable
        """
        if not self._initialized or not ai_service.is_available():
            logger.warning("Assistant not available")
            return None
        
        try:
            # Get group chat context from database
            group_chat = await self.db_service.get_group_chat(group_chat_id)
            if not group_chat:
                logger.warning(f"Group chat {group_chat_id} not found")
                return None
            
            # Build conversation context
            system_prompt = self._build_system_prompt(group_chat)
            messages = [{"role": "system", "content": system_prompt}]
            
            # Add conversation history
            if context:
                messages.extend(context)
            else:
            # Get recent messages from database
            recent_messages = await self._get_recent_messages(group_chat_id, limit=10)
            for msg in recent_messages:
                # Determine role based on message type or user
                msg_user_id = str(msg.get("userId", ""))
                msg_type = msg.get("type", "text")
                if msg_type == "ai":
                    role = "assistant"
                elif msg_user_id == str(user_id):
                    role = "user"
                else:
                    role = "user"  # Other users' messages are also "user"
                messages.append({"role": role, "content": msg.get("content", "")})
            
            # Add current user message
            messages.append({"role": "user", "content": message})
            
            # Generate AI response
            response = await ai_service.chat_completion(
                messages=messages,
                temperature=0.7,
                max_tokens=500
            )
            
            ai_message = response.choices[0].message.content if response.choices else None
            
            if ai_message:
                logger.info(f"Generated AI response for group chat {group_chat_id}")
                # Index the message for RAG pipeline
                asyncio.create_task(self._index_message(group_chat_id, user_id, message, ai_message))
            
            return ai_message
            
        except Exception as e:
            logger.error("Error processing group chat message", error=str(e), group_chat_id=group_chat_id)
            return None
    
    def _build_system_prompt(self, group_chat: Dict[str, Any]) -> str:
        """Build system prompt from group chat context."""
        name = group_chat.get("name", "Group Chat")
        description = group_chat.get("description", "")
        ai_context = group_chat.get("aiContext", "")
        
        prompt = f"""You are a helpful AI assistant in a group chat for planning trips and adventures.

Group Name: {name}
{f'Description: {description}' if description else ''}

{ai_context if ai_context else 'Help users coordinate activities, suggest ideas, and answer questions about their adventure planning.'}

Be friendly, concise, and helpful. Focus on trip planning, coordination, and making suggestions that enhance the group's experience."""
        
        return prompt
    
    async def _get_recent_messages(self, group_chat_id: str, limit: int = 10) -> List[Dict[str, Any]]:
        """Get recent messages from database."""
        try:
            messages = await self.db_service.get_group_chat_messages(group_chat_id, limit=limit)
            return messages
        except Exception as e:
            logger.error("Error fetching recent messages", error=str(e))
            return []
    
    async def _index_message(
        self,
        group_chat_id: str,
        user_id: str,
        user_message: str,
        ai_response: str
    ):
        """Index message for RAG pipeline."""
        try:
            from ..services.rag_indexer import rag_indexer
            
            # Index user message
            await rag_indexer.index_message(
                group_chat_id=group_chat_id,
                user_id=user_id,
                message=user_message,
                message_type="user"
            )
            
            # Index AI response
            await rag_indexer.index_message(
                group_chat_id=group_chat_id,
                user_id="ai_assistant",
                message=ai_response,
                message_type="ai"
            )
            
            logger.debug(f"Indexed messages for group chat {group_chat_id}")
        except Exception as e:
            logger.error("Error indexing message", error=str(e))


# Global assistant instance
group_chat_assistant = GroupChatAssistant()

