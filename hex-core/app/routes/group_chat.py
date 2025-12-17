"""Group chat AI assistant routes for hex-core."""
from fastapi import APIRouter, HTTPException, Header
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from ..services.group_chat_assistant import group_chat_assistant
from ..services.rag_indexer import rag_indexer
from ..logging_config import get_logger
from ..settings import settings

logger = get_logger("hex-core.group_chat_routes")

router = APIRouter()


class IndexRequest(BaseModel):
    """Request model for indexing a message."""
    group_chat_id: str
    user_id: str
    message: str
    message_type: str = "user"
    metadata: Optional[Dict[str, Any]] = None


class MessageRequest(BaseModel):
    """Request model for processing a group chat message."""
    group_chat_id: str
    user_id: str
    message: str
    context: Optional[List[Dict[str, str]]] = None


class MessageResponse(BaseModel):
    """Response model for AI assistant message."""
    success: bool
    message: Optional[str] = None
    error: Optional[str] = None


class SearchRequest(BaseModel):
    """Request model for RAG search."""
    query: str
    group_chat_id: Optional[str] = None
    limit: int = 5


class SearchResponse(BaseModel):
    """Response model for RAG search."""
    success: bool
    results: List[Dict[str, Any]] = []
    error: Optional[str] = None


@router.post("/assistant/message", response_model=MessageResponse)
async def process_group_chat_message(
    request: MessageRequest,
    x_api_key: Optional[str] = Header(None)
):
    """
    Process a group chat message and generate AI response.
    
    This endpoint processes user messages in group chats and generates
    contextual AI responses using the RAG pipeline.
    """
    try:
        # Validate API key if configured
        if settings.PYAGENT_API_KEY and x_api_key != settings.PYAGENT_API_KEY:
            raise HTTPException(status_code=401, detail="Invalid API key")
        
        # Process message with AI assistant
        ai_response = await group_chat_assistant.process_message(
            group_chat_id=request.group_chat_id,
            user_id=request.user_id,
            message=request.message,
            context=request.context
        )
        
        if ai_response:
            return MessageResponse(success=True, message=ai_response)
        else:
            return MessageResponse(
                success=False,
                error="AI assistant not available or failed to generate response"
            )
            
    except HTTPException:
        raise
    except Exception as e:
        logger.error("Error processing group chat message", error=str(e))
        raise HTTPException(
            status_code=500,
            detail="Internal server error"
        )


@router.post("/assistant/search", response_model=SearchResponse)
async def search_group_chat_context(
    request: SearchRequest,
    x_api_key: Optional[str] = Header(None)
):
    """
    Search group chat messages using RAG.
    
    This endpoint searches indexed group chat messages to find
    relevant context for AI responses.
    """
    try:
        # Validate API key if configured
        if settings.PYAGENT_API_KEY and x_api_key != settings.PYAGENT_API_KEY:
            raise HTTPException(status_code=401, detail="Invalid API key")
        
        # Search RAG index
        results = await rag_indexer.search(
            query=request.query,
            group_chat_id=request.group_chat_id,
            limit=request.limit
        )
        
        return SearchResponse(success=True, results=results)
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error("Error searching group chat context", error=str(e))
        raise HTTPException(
            status_code=500,
            detail="Internal server error"
        )


@router.post("/assistant/index")
async def index_message(
    request: IndexRequest,
    x_api_key: Optional[str] = Header(None)
):
    """
    Index a group chat message for RAG pipeline.
    
    This endpoint is called by the Node.js backend to index messages
    as they are saved to the database.
    """
    try:
        # Validate API key if configured
        if settings.PYAGENT_API_KEY and x_api_key != settings.PYAGENT_API_KEY:
            raise HTTPException(status_code=401, detail="Invalid API key")
        
        # Index the message
        success = await rag_indexer.index_message(
            group_chat_id=request.group_chat_id,
            user_id=request.user_id,
            message=request.message,
            message_type=request.message_type,
            metadata=request.metadata
        )
        
        return {
            "success": success,
            "group_chat_id": request.group_chat_id
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error("Error indexing message", error=str(e))
        raise HTTPException(
            status_code=500,
            detail="Internal server error"
        )


@router.get("/assistant/context/{group_chat_id}")
async def get_group_chat_context(
    group_chat_id: str,
    query: Optional[str] = None,
    limit: int = 10,
    x_api_key: Optional[str] = Header(None)
):
    """
    Get relevant context from a group chat for RAG.
    
    Returns indexed messages that can be used as context for AI responses.
    """
    try:
        # Validate API key if configured
        if settings.PYAGENT_API_KEY and x_api_key != settings.PYAGENT_API_KEY:
            raise HTTPException(status_code=401, detail="Invalid API key")
        
        # Get context
        context = await rag_indexer.get_group_chat_context(
            group_chat_id=group_chat_id,
            query=query,
            limit=limit
        )
        
        return {
            "success": True,
            "group_chat_id": group_chat_id,
            "context": context
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error("Error getting group chat context", error=str(e))
        raise HTTPException(
            status_code=500,
            detail="Internal server error"
        )

