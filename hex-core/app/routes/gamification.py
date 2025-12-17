"""Gamification routes for hex-core."""
from fastapi import APIRouter, HTTPException, Request
from typing import Optional
from ..services.gamification_service import gamification_service
from ..utils.response_formatter import format_success_response
from ..logging_config import get_logger

router = APIRouter()
logger = get_logger("hex-core.gamification_routes")


@router.get("/stats/{user_id}", response_model=dict)
async def get_user_stats(user_id: str, req: Request):
    """Get user statistics."""
    request_id = getattr(req.state, 'request_id', 'unknown')
    
    try:
        stats = await gamification_service.get_user_stats(user_id)
        return format_success_response(
            data=stats,
            request_id=request_id
        )
    except Exception as e:
        logger.error("Failed to get user stats", error=str(e), request_id=request_id)
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/leaderboard", response_model=dict)
async def get_leaderboard(
    type: str = "points",
    limit: int = 100,
    time_range: Optional[str] = None,
    req: Request = None
):
    """Get leaderboard."""
    request_id = getattr(req.state, 'request_id', 'unknown') if req else 'unknown'
    
    try:
        leaderboard = await gamification_service.get_leaderboard(
            type=type,
            limit=limit,
            time_range=time_range
        )
        return format_success_response(
            data={"leaderboard": leaderboard, "type": type},
            request_id=request_id
        )
    except Exception as e:
        logger.error("Failed to get leaderboard", error=str(e), request_id=request_id)
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/points/award", response_model=dict)
async def award_points(
    user_id: str,
    points: int,
    reason: str,
    adventure_id: Optional[str] = None,
    req: Request = None
):
    """Award points to a user."""
    request_id = getattr(req.state, 'request_id', 'unknown') if req else 'unknown'
    
    try:
        stats = await gamification_service.award_points(
            user_id=user_id,
            points=points,
            reason=reason,
            adventure_id=adventure_id
        )
        return format_success_response(
            data=stats,
            request_id=request_id
        )
    except Exception as e:
        logger.error("Failed to award points", error=str(e), request_id=request_id)
        raise HTTPException(status_code=500, detail=str(e))

