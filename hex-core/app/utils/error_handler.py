"""Error handling utilities for hex-core."""
from typing import Optional, Dict, Any
from fastapi import HTTPException, status
from ..logging_config import get_logger

logger = get_logger("hex-core.errors")


class HexCoreError(Exception):
    """Base exception for hex-core."""
    def __init__(self, message: str, code: str = "INTERNAL_ERROR", status_code: int = 500):
        self.message = message
        self.code = code
        self.status_code = status_code
        super().__init__(self.message)


class ValidationError(HexCoreError):
    """Validation error."""
    def __init__(self, message: str, field: Optional[str] = None):
        super().__init__(message, code="VALIDATION_ERROR", status_code=400)
        self.field = field


class AuthenticationError(HexCoreError):
    """Authentication error."""
    def __init__(self, message: str = "Authentication failed"):
        super().__init__(message, code="AUTH_ERROR", status_code=401)


class AuthorizationError(HexCoreError):
    """Authorization error."""
    def __init__(self, message: str = "Authorization failed"):
        super().__init__(message, code="AUTHORIZATION_ERROR", status_code=403)


class NotFoundError(HexCoreError):
    """Not found error."""
    def __init__(self, message: str = "Resource not found"):
        super().__init__(message, code="NOT_FOUND", status_code=404)


class RateLimitError(HexCoreError):
    """Rate limit error."""
    def __init__(self, message: str = "Rate limit exceeded"):
        super().__init__(message, code="RATE_LIMIT", status_code=429)


def handle_error(error: Exception) -> HTTPException:
    """Convert exception to HTTPException."""
    if isinstance(error, HexCoreError):
        logger.error("HexCore error", error=error.message, code=error.code)
        return HTTPException(
            status_code=error.status_code,
            detail={
                "error": error.code,
                "message": error.message
            }
        )
    
    # Log unexpected errors
    logger.error("Unexpected error", error=str(error), type=type(error).__name__)
    return HTTPException(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        detail="Internal server error"
    )


def create_error_response(error_code: str, message: str, status_code: int = 400) -> Dict[str, Any]:
    """Create standardized error response."""
    return {
        "success": False,
        "error": {
            "code": error_code,
            "message": message
        }
    }

