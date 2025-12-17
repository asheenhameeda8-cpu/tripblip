"""Response formatting utilities for hex-core."""
from typing import Any, Dict, Optional
from datetime import datetime


def format_success_response(
    data: Any,
    message: Optional[str] = None,
    request_id: Optional[str] = None
) -> Dict[str, Any]:
    """Format successful API response."""
    response = {
        "success": True,
        "data": data,
        "timestamp": datetime.utcnow().isoformat()
    }
    
    if message:
        response["message"] = message
    
    if request_id:
        response["request_id"] = request_id
    
    return response


def format_error_response(
    error_code: str,
    message: str,
    request_id: Optional[str] = None,
    details: Optional[Dict[str, Any]] = None
) -> Dict[str, Any]:
    """Format error API response."""
    response = {
        "success": False,
        "error": {
            "code": error_code,
            "message": message
        },
        "timestamp": datetime.utcnow().isoformat()
    }
    
    if request_id:
        response["request_id"] = request_id
    
    if details:
        response["error"]["details"] = details
    
    return response


def format_paginated_response(
    items: list,
    page: int = 1,
    page_size: int = 20,
    total: Optional[int] = None,
    request_id: Optional[str] = None
) -> Dict[str, Any]:
    """Format paginated response."""
    response = {
        "success": True,
        "data": {
            "items": items,
            "pagination": {
                "page": page,
                "page_size": page_size,
                "total": total or len(items),
                "pages": (total or len(items)) // page_size + 1 if (total or len(items)) % page_size > 0 else (total or len(items)) // page_size
            }
        },
        "timestamp": datetime.utcnow().isoformat()
    }
    
    if request_id:
        response["request_id"] = request_id
    
    return response

