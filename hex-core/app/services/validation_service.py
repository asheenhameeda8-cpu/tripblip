"""Validation service for hex-core."""
import re
from typing import Any, Dict, List, Optional
from ..logging_config import get_logger

logger = get_logger("hex-core.validation")


class ValidationService:
    """Service for validating data and inputs."""
    
    @staticmethod
    def validate_email(email: str) -> bool:
        """Validate email address format."""
        pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
        return bool(re.match(pattern, email))
    
    @staticmethod
    def validate_phone(phone: str) -> bool:
        """Validate phone number format."""
        pattern = r'^\+?1?\d{9,15}$'
        return bool(re.match(pattern, phone))
    
    @staticmethod
    def validate_url(url: str) -> bool:
        """Validate URL format."""
        pattern = r'^https?://(?:[-\w.])+(?:[:\d]+)?(?:/(?:[\w/_.])*(?:\?(?:[\w&=%.])*)?(?:#(?:\w*))?)?$'
        return bool(re.match(pattern, url))
    
    @staticmethod
    def validate_latitude(lat: float) -> bool:
        """Validate latitude value."""
        return -90.0 <= lat <= 90.0
    
    @staticmethod
    def validate_longitude(lng: float) -> bool:
        """Validate longitude value."""
        return -180.0 <= lng <= 180.0
    
    @staticmethod
    def validate_coordinates(lat: float, lng: float) -> bool:
        """Validate coordinate pair."""
        return ValidationService.validate_latitude(lat) and ValidationService.validate_longitude(lng)
    
    @staticmethod
    def validate_string_length(value: str, min_length: int = 0, max_length: int = 1000) -> bool:
        """Validate string length."""
        return min_length <= len(value) <= max_length
    
    @staticmethod
    def validate_required_fields(data: Dict[str, Any], required: List[str]) -> Optional[str]:
        """Validate that all required fields are present."""
        missing = [field for field in required if field not in data or data[field] is None]
        if missing:
            return f"Missing required fields: {', '.join(missing)}"
        return None
    
    @staticmethod
    def sanitize_string(value: str) -> str:
        """Sanitize string input."""
        # Remove potentially dangerous characters
        value = re.sub(r'[<>"\']', '', value)
        return value.strip()
    
    @staticmethod
    def validate_session_id(session_id: str) -> bool:
        """Validate session ID format."""
        pattern = r'^[a-zA-Z0-9_-]{20,100}$'
        return bool(re.match(pattern, session_id))


# Global validation instance
validation_service = ValidationService()

