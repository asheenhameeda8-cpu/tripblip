"""Health check routes for hex-core."""
from fastapi import APIRouter, Depends
from typing import Dict, Any
import time
from ..services.cache_service import cache_service
from ..services.database_service import database_service
from ..settings import settings
from ..logging_config import get_logger

router = APIRouter()
logger = get_logger("hex-core.health")


@router.get("/health")
async def health_check() -> Dict[str, Any]:
    """Comprehensive health check endpoint."""
    health_status = {
        "status": "healthy",
        "version": "1.0.0",
        "timestamp": time.time(),
        "services": {}
    }
    
    # Check Redis
    try:
        await cache_service.connect()
        await cache_service.client.ping()
        health_status["services"]["redis"] = "healthy"
    except Exception as e:
        logger.warning("Redis health check failed", error=str(e))
        health_status["services"]["redis"] = "unhealthy"
    
    # Check MongoDB
    try:
        await database_service.connect()
        await database_service.client.admin.command('ping')
        health_status["services"]["database"] = "healthy"
    except Exception as e:
        logger.warning("Database health check failed", error=str(e))
        health_status["services"]["database"] = "unhealthy"
    
    # Check AI service
    health_status["services"]["ai"] = "ready" if settings.OPENAI_API_KEY else "disabled"
    
    # Overall status
    if any(status == "unhealthy" for status in health_status["services"].values()):
        health_status["status"] = "degraded"
    
    return health_status


@router.get("/health/ready")
async def readiness_check() -> Dict[str, Any]:
    """Readiness check endpoint."""
    return {
        "ready": True,
        "timestamp": time.time()
    }


@router.get("/health/live")
async def liveness_check() -> Dict[str, Any]:
    """Liveness check endpoint."""
    return {
        "alive": True,
        "timestamp": time.time()
    }

