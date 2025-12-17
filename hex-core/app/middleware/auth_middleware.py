"""Authentication middleware for hex-core."""
from fastapi import Request, HTTPException, status
from typing import Optional
from ..services.encryption_service import encryption_service
from ..logging_config import get_logger

logger = get_logger("hex-core.auth")


async def verify_api_key(request: Request) -> Optional[str]:
    """Verify API key from request headers."""
    api_key = request.headers.get("x-api-key")
    if not api_key:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="API key required"
        )
    
    # In a real implementation, verify against database
    # For now, just return the key
    return api_key


async def verify_bearer_token(request: Request) -> Optional[dict]:
    """Verify Bearer token from Authorization header."""
    auth_header = request.headers.get("authorization")
    if not auth_header or not auth_header.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Bearer token required"
        )
    
    token = auth_header.replace("Bearer ", "")
    
    # In a real implementation, decode and verify JWT
    # For now, return a placeholder
    try:
        # Decode token (placeholder)
        return {"user_id": "placeholder", "token": token}
    except Exception as e:
        logger.error("Token verification failed", error=str(e))
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token"
        )


async def get_current_user(request: Request) -> dict:
    """Get current user from request."""
    # Try Bearer token first
    try:
        return await verify_bearer_token(request)
    except HTTPException:
        pass
    
    # Fall back to API key
    api_key = await verify_api_key(request)
    return {"api_key": api_key, "type": "api_key"}

