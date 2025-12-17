"""Session management routes for hex-core."""
from fastapi import APIRouter, HTTPException, Depends, Request
from typing import List
from ..models.session import Session, SessionCreate, SessionUpdate
from ..services.database_service import database_service
from ..utils.helpers import generate_session_id
from ..utils.response_formatter import format_success_response, format_error_response
from ..logging_config import get_logger
from datetime import datetime, timedelta

router = APIRouter()
logger = get_logger("hex-core.session")


@router.post("/sessions", response_model=dict)
async def create_session(session_data: SessionCreate, request: Request):
    """Create a new session."""
    request_id = getattr(request.state, 'request_id', 'unknown')
    
    try:
        session_id = generate_session_id()
        expires_at = None
        if session_data.expires_in:
            expires_at = datetime.utcnow() + timedelta(seconds=session_data.expires_in)
        
        session = Session(
            session_id=session_id,
            user_id=session_data.user_id,
            expires_at=expires_at,
            metadata=session_data.metadata
        )
        
        # Store in database
        await database_service.insert_one("sessions", session.dict())
        
        logger.info("Session created", session_id=session_id, request_id=request_id)
        return format_success_response(
            data=session.dict(),
            request_id=request_id
        )
    except Exception as e:
        logger.error("Failed to create session", error=str(e), request_id=request_id)
        raise HTTPException(status_code=500, detail="Failed to create session")


@router.get("/sessions/{session_id}", response_model=dict)
async def get_session(session_id: str, request: Request):
    """Get session by ID."""
    request_id = getattr(request.state, 'request_id', 'unknown')
    
    try:
        session_data = await database_service.find_one("sessions", {"session_id": session_id})
        if not session_data:
            raise HTTPException(status_code=404, detail="Session not found")
        
        return format_success_response(
            data=session_data,
            request_id=request_id
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error("Failed to get session", error=str(e), request_id=request_id)
        raise HTTPException(status_code=500, detail="Failed to get session")


@router.put("/sessions/{session_id}", response_model=dict)
async def update_session(session_id: str, update_data: SessionUpdate, request: Request):
    """Update session."""
    request_id = getattr(request.state, 'request_id', 'unknown')
    
    try:
        update_dict = {}
        if update_data.metadata is not None:
            update_dict["metadata"] = update_data.metadata
        if update_data.status is not None:
            update_dict["status"] = update_data.status
        
        update_dict["updated_at"] = datetime.utcnow()
        
        success = await database_service.update_one(
            "sessions",
            {"session_id": session_id},
            update_dict
        )
        
        if not success:
            raise HTTPException(status_code=404, detail="Session not found")
        
        logger.info("Session updated", session_id=session_id, request_id=request_id)
        return format_success_response(
            data={"session_id": session_id, "updated": True},
            request_id=request_id
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error("Failed to update session", error=str(e), request_id=request_id)
        raise HTTPException(status_code=500, detail="Failed to update session")


@router.delete("/sessions/{session_id}", response_model=dict)
async def delete_session(session_id: str, request: Request):
    """Delete session."""
    request_id = getattr(request.state, 'request_id', 'unknown')
    
    try:
        success = await database_service.delete_one("sessions", {"session_id": session_id})
        if not success:
            raise HTTPException(status_code=404, detail="Session not found")
        
        logger.info("Session deleted", session_id=session_id, request_id=request_id)
        return format_success_response(
            data={"session_id": session_id, "deleted": True},
            request_id=request_id
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error("Failed to delete session", error=str(e), request_id=request_id)
        raise HTTPException(status_code=500, detail="Failed to delete session")

