"""Validators for hex-core."""
from typing import Any, Optional
from pydantic import BaseModel, ValidationError
from ..services.validation_service import validation_service
from ..logging_config import get_logger

logger = get_logger("hex-core.validators")


def validate_request_data(model: type[BaseModel], data: dict) -> tuple[bool, Optional[BaseModel], Optional[str]]:
    """Validate request data against Pydantic model."""
    try:
        instance = model(**data)
        return True, instance, None
    except ValidationError as e:
        error_msg = "; ".join([f"{err['loc']}: {err['msg']}" for err in e.errors()])
        return False, None, error_msg
    except Exception as e:
        logger.error("Validation error", error=str(e))
        return False, None, str(e)


def validate_coordinates(lat: float, lng: float) -> tuple[bool, Optional[str]]:
    """Validate geographic coordinates."""
    if not validation_service.validate_latitude(lat):
        return False, "Latitude must be between -90 and 90"
    
    if not validation_service.validate_longitude(lng):
        return False, "Longitude must be between -180 and 180"
    
    return True, None


def validate_session_id(session_id: str) -> tuple[bool, Optional[str]]:
    """Validate session ID format."""
    if not validation_service.validate_session_id(session_id):
        return False, "Invalid session ID format"
    
    return True, None


def validate_email(email: str) -> tuple[bool, Optional[str]]:
    """Validate email address."""
    if not validation_service.validate_email(email):
        return False, "Invalid email format"
    
    return True, None


def validate_string(value: str, min_length: int = 1, max_length: int = 1000) -> tuple[bool, Optional[str]]:
    """Validate string length."""
    if not validation_service.validate_string_length(value, min_length, max_length):
        return False, f"String length must be between {min_length} and {max_length}"
    
    return True, None

