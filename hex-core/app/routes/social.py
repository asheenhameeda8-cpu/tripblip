"""Social routes for hex-core."""
from fastapi import APIRouter, HTTPException, Request
from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field
from ..services.social_service import social_service
from ..utils.response_formatter import format_success_response
from ..logging_config import get_logger

router = APIRouter()
logger = get_logger("hex-core.social_routes")


class FriendRequest(BaseModel):
    """Request model for friend operations."""
    friend_id: str = Field(..., description="Friend user ID")


class EventCreateRequest(BaseModel):
    """Request model for event creation."""
    name: str = Field(..., description="Event name")
    description: Optional[str] = Field(None, description="Event description")
    type: str = Field(..., description="Event type")
    location: Dict[str, Any] = Field(..., description="Event location")
    start_time: str = Field(..., description="Start time (ISO format)")
    end_time: str = Field(..., description="End time (ISO format)")
    capacity: int = Field(default=50, description="Event capacity")


@router.post("/friends/add", response_model=dict)
async def add_friend(
    request: FriendRequest,
    user_id: str = "default_user",
    req: Request = None
):
    """Add a friend."""
    request_id = getattr(req.state, 'request_id', 'unknown') if req else 'unknown'
    
    try:
        result = await social_service.add_friend(user_id, request.friend_id)
        return format_success_response(data=result, request_id=request_id)
    except Exception as e:
        logger.error("Failed to add friend", error=str(e), request_id=request_id)
        raise HTTPException(status_code=400, detail=str(e))


@router.delete("/friends/{friend_id}", response_model=dict)
async def remove_friend(
    friend_id: str,
    user_id: str = "default_user",
    req: Request = None
):
    """Remove a friend."""
    request_id = getattr(req.state, 'request_id', 'unknown') if req else 'unknown'
    
    try:
        result = await social_service.remove_friend(user_id, friend_id)
        return format_success_response(data=result, request_id=request_id)
    except Exception as e:
        logger.error("Failed to remove friend", error=str(e), request_id=request_id)
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/friends", response_model=dict)
async def get_friends(
    user_id: str = "default_user",
    req: Request = None
):
    """Get user's friends list."""
    request_id = getattr(req.state, 'request_id', 'unknown') if req else 'unknown'
    
    try:
        friends = await social_service.get_friends(user_id)
        return format_success_response(data={"friends": friends}, request_id=request_id)
    except Exception as e:
        logger.error("Failed to get friends", error=str(e), request_id=request_id)
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/events/create", response_model=dict)
async def create_event(
    request: EventCreateRequest,
    user_id: str = "default_user",
    req: Request = None
):
    """Create a new event."""
    request_id = getattr(req.state, 'request_id', 'unknown') if req else 'unknown'
    
    try:
        event = await social_service.create_event(user_id, request.dict())
        return format_success_response(data=event, request_id=request_id)
    except Exception as e:
        logger.error("Failed to create event", error=str(e), request_id=request_id)
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/events/{event_id}/rsvp", response_model=dict)
async def rsvp_to_event(
    event_id: str,
    status: str = "confirmed",
    user_id: str = "default_user",
    req: Request = None
):
    """RSVP to an event."""
    request_id = getattr(req.state, 'request_id', 'unknown') if req else 'unknown'
    
    try:
        result = await social_service.rsvp_to_event(user_id, event_id, status)
        return format_success_response(data=result, request_id=request_id)
    except Exception as e:
        logger.error("Failed to RSVP", error=str(e), request_id=request_id)
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/events/recommendations", response_model=dict)
async def get_event_recommendations(
    lat: float,
    lng: float,
    limit: int = 10,
    user_id: str = "default_user",
    req: Request = None
):
    """Get event recommendations."""
    request_id = getattr(req.state, 'request_id', 'unknown') if req else 'unknown'
    
    try:
        events = await social_service.get_event_recommendations(
            user_id,
            {"lat": lat, "lng": lng},
            limit
        )
        return format_success_response(data={"events": events}, request_id=request_id)
    except Exception as e:
        logger.error("Failed to get recommendations", error=str(e), request_id=request_id)
        raise HTTPException(status_code=500, detail=str(e))

