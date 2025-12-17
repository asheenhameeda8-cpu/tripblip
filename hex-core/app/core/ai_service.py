"""AI service for hex-core."""
import openai
from typing import Optional, List, Dict, Any, AsyncGenerator
from ..settings import settings
from ..logging_config import get_logger

logger = get_logger("hex-core.ai")


class AIService:
    """Service for AI operations."""
    
    def __init__(self):
        self.client: Optional[openai.OpenAI] = None
        self._initialized = False
    
    def initialize(self):
        """Initialize OpenAI client."""
        if not settings.OPENAI_API_KEY:
            logger.warning("OpenAI API key not configured")
            return
        
        try:
            self.client = openai.OpenAI(api_key=settings.OPENAI_API_KEY)
            self._initialized = True
            logger.info("AI service initialized")
        except Exception as e:
            logger.error("Failed to initialize AI service", error=str(e))
            self._initialized = False
    
    def is_available(self) -> bool:
        """Check if AI service is available."""
        return self._initialized and self.client is not None
    
    async def chat_completion(
        self,
        messages: List[Dict[str, str]],
        temperature: Optional[float] = None,
        max_tokens: Optional[int] = None,
        stream: bool = False
    ) -> Any:
        """Create chat completion."""
        if not self.is_available():
            raise ValueError("AI service not available")
        
        params = {
            "model": settings.OPENAI_MODEL,
            "messages": messages,
            "temperature": temperature or settings.AI_TEMPERATURE,
            "max_tokens": max_tokens or settings.AI_MAX_TOKENS,
            "top_p": settings.AI_TOP_P,
        }
        
        if stream:
            params["stream"] = True
        
        try:
            if stream:
                return self.client.chat.completions.create(**params)
            else:
                return self.client.chat.completions.create(**params)
        except Exception as e:
            logger.error("AI chat completion error", error=str(e))
            raise
    
    async def generate_embedding(self, text: str) -> Optional[List[float]]:
        """Generate embedding for text."""
        if not self.is_available():
            return None
        
        try:
            response = self.client.embeddings.create(
                model="text-embedding-ada-002",
                input=text
            )
            return response.data[0].embedding
        except Exception as e:
            logger.error("Embedding generation error", error=str(e))
            return None


# Global AI service instance
ai_service = AIService()

