"""Session manager for hex-core."""
from typing import Optional, Dict, Any
from datetime import datetime, timedelta
from ..models.session import Session, SessionStatus
from ..services.database_service import database_service
from ..services.cache_service import cache_service
from ..utils.helpers import generate_session_id
from ..logging_config import get_logger

logger = get_logger("hex-core.session_manager")


class SessionManager:
    """Manager for session operations."""
    
    async def create_session(
        self,
        user_id: Optional[str] = None,
        expires_in: int = 3600,
        metadata: Optional[Dict[str, Any]] = None
    ) -> Session:
        """Create a new session."""
        session_id = generate_session_id()
        expires_at = datetime.utcnow() + timedelta(seconds=expires_in)
        
        session = Session(
            session_id=session_id,
            user_id=user_id,
            expires_at=expires_at,
            metadata=metadata or {}
        )
        
        # Store in database
        await database_service.insert_one("sessions", session.dict())
        
        # Cache for quick access
        await cache_service.set(
            f"session:{session_id}",
            session.dict(),
            ttl=expires_in
        )
        
        logger.info("Session created", session_id=session_id, user_id=user_id)
        return session
    
    async def get_session(self, session_id: str) -> Optional[Session]:
        """Get session by ID."""
        # Try cache first
        cached = await cache_service.get(f"session:{session_id}")
        if cached:
            return Session(**cached)
        
        # Fall back to database
        session_data = await database_service.find_one("sessions", {"session_id": session_id})
        if not session_data:
            return None
        
        session = Session(**session_data)
        
        # Cache it
        if session.expires_at:
            ttl = int((session.expires_at - datetime.utcnow()).total_seconds())
            if ttl > 0:
                await cache_service.set(f"session:{session_id}", session.dict(), ttl=ttl)
        
        return session
    
    async def update_session(
        self,
        session_id: str,
        metadata: Optional[Dict[str, Any]] = None,
        status: Optional[SessionStatus] = None
    ) -> bool:
        """Update session."""
        update_dict = {"updated_at": datetime.utcnow()}
        
        if metadata is not None:
            update_dict["metadata"] = metadata
        
        if status is not None:
            update_dict["status"] = status
        
        success = await database_service.update_one(
            "sessions",
            {"session_id": session_id},
            update_dict
        )
        
        if success:
            # Invalidate cache
            await cache_service.delete(f"session:{session_id}")
            logger.info("Session updated", session_id=session_id)
        
        return success
    
    async def delete_session(self, session_id: str) -> bool:
        """Delete session."""
        success = await database_service.delete_one("sessions", {"session_id": session_id})
        
        if success:
            await cache_service.delete(f"session:{session_id}")
            logger.info("Session deleted", session_id=session_id)
        
        return success
    
    async def is_session_valid(self, session_id: str) -> bool:
        """Check if session is valid."""
        session = await self.get_session(session_id)
        if not session:
            return False
        
        if session.status != SessionStatus.ACTIVE:
            return False
        
        if session.expires_at and session.expires_at < datetime.utcnow():
            return False
        
        return True


# Global session manager instance
session_manager = SessionManager()

