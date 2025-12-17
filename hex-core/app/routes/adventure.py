"""Adventure routes for hex-core."""
from fastapi import APIRouter, HTTPException, Request, Depends
from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field
from ..services.adventure_service import adventure_service
from ..services.gamification_service import gamification_service
from ..services.social_service import social_service
from ..utils.response_formatter import format_success_response, format_error_response
from ..utils.validators import validate_coordinates
from ..logging_config import get_logger

router = APIRouter()
logger = get_logger("hex-core.adventure_routes")


class AdventureRequest(BaseModel):
    """Request model for adventure generation."""
    location: Dict[str, float] = Field(..., description="Location coordinates")
    interests: List[str] = Field(..., min_items=1, description="User interests")
    preferences: Optional[Dict[str, Any]] = Field(None, description="User preferences")
    constraints: Optional[Dict[str, Any]] = Field(None, description="Adventure constraints")


class AdventureShareRequest(BaseModel):
    """Request model for sharing adventure."""
    friends: Optional[List[str]] = Field(None, description="Friend IDs to share with")
    is_public: bool = Field(default=False, description="Make adventure public")


@router.post("/generate", response_model=dict)
async def generate_adventure(
    request: AdventureRequest,
    req: Request,
    user_id: str = "default_user"  # Would come from auth in production
):
    """Generate a personalized adventure."""
    request_id = getattr(req.state, 'request_id', 'unknown')
    
    try:
        # Validate location
        valid, error = validate_coordinates(
            request.location.get('lat'),
            request.location.get('lng')
        )
        if not valid:
            raise HTTPException(status_code=400, detail=error)
        
        # Generate adventure
        adventure = await adventure_service.generate_adventure(
            user_id=user_id,
            location=request.location,
            interests=request.interests,
            preferences=request.preferences,
            constraints=request.constraints
        )
        
        logger.info("Adventure generated", user_id=user_id, request_id=request_id)
        return format_success_response(
            data=adventure,
            request_id=request_id
        )
        
    except Exception as e:
        logger.error("Adventure generation failed", error=str(e), request_id=request_id)
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/{adventure_id}/complete", response_model=dict)
async def complete_adventure(
    adventure_id: str,
    req: Request,
    user_id: str = "default_user"
):
    """Mark adventure as completed and award points."""
    request_id = getattr(req.state, 'request_id', 'unknown')
    
    try:
        # Award points for completion
        points = 50  # Base points for completion
        await gamification_service.award_points(
            user_id=user_id,
            points=points,
            reason="Adventure completed",
            adventure_id=adventure_id
        )
        
        # Update streak
        await gamification_service.update_streak(user_id)
        
        # Check for badges
        badges = await gamification_service.check_and_award_badges(
            user_id=user_id,
            action="adventure_completed",
            context={"adventure_id": adventure_id}
        )
        
        logger.info("Adventure completed", user_id=user_id, adventure_id=adventure_id, request_id=request_id)
        return format_success_response(
            data={
                "adventure_id": adventure_id,
                "points_awarded": points,
                "badges_earned": badges
            },
            request_id=request_id
        )
        
    except Exception as e:
        logger.error("Failed to complete adventure", error=str(e), request_id=request_id)
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/{adventure_id}/share", response_model=dict)
async def share_adventure(
    adventure_id: str,
    share_data: AdventureShareRequest,
    req: Request,
    user_id: str = "default_user"
):
    """Share an adventure with friends or make it public."""
    request_id = getattr(req.state, 'request_id', 'unknown')
    
    try:
        result = await social_service.share_adventure(
            user_id=user_id,
            adventure_id=adventure_id,
            share_data=share_data.dict()
        )
        
        logger.info("Adventure shared", user_id=user_id, adventure_id=adventure_id, request_id=request_id)
        return format_success_response(
            data=result,
            request_id=request_id
        )
        
    except Exception as e:
        logger.error("Failed to share adventure", error=str(e), request_id=request_id)
        raise HTTPException(status_code=500, detail=str(e))

