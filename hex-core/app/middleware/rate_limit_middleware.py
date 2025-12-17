"""Rate limiting middleware for hex-core."""
from fastapi import Request, HTTPException, status
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import Response
from ..services.rate_limit_service import rate_limit_service
from ..logging_config import get_logger

logger = get_logger("hex-core.ratelimit")


class RateLimitMiddleware(BaseHTTPMiddleware):
    """Middleware for rate limiting requests."""
    
    def __init__(self, app, max_requests: int = 100, window_seconds: int = 60):
        super().__init__(app)
        self.max_requests = max_requests
        self.window_seconds = window_seconds
    
    async def dispatch(self, request: Request, call_next):
        """Process request with rate limiting."""
        # Get client identifier (IP address or API key)
        client_id = self._get_client_id(request)
        
        # Check rate limit
        allowed, remaining = rate_limit_service.check_rate_limit(
            identifier=client_id,
            max_requests=self.max_requests,
            window_seconds=self.window_seconds
        )
        
        if not allowed:
            logger.warning("Rate limit exceeded", client_id=client_id)
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Rate limit exceeded. Please try again later.",
                headers={"X-RateLimit-Remaining": "0"}
            )
        
        # Add rate limit headers
        response: Response = await call_next(request)
        response.headers["X-RateLimit-Remaining"] = str(remaining)
        response.headers["X-RateLimit-Limit"] = str(self.max_requests)
        
        return response
    
    def _get_client_id(self, request: Request) -> str:
        """Get client identifier for rate limiting."""
        # Try API key first
        api_key = request.headers.get("x-api-key")
        if api_key:
            return f"api_key:{api_key[:8]}"
        
        # Fall back to IP address
        client_host = request.client.host if request.client else "unknown"
        return f"ip:{client_host}"

