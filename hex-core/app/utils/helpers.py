"""Helper utilities for hex-core."""
import uuid
import time
from typing import Any, Dict, Optional
from datetime import datetime, timedelta


def generate_id(prefix: str = "") -> str:
    """Generate a unique identifier."""
    id_str = str(uuid.uuid4())
    if prefix:
        return f"{prefix}_{id_str}"
    return id_str


def generate_session_id() -> str:
    """Generate a session ID."""
    return generate_id("session")


def generate_request_id() -> str:
    """Generate a request ID."""
    return generate_id("req")


def timestamp() -> float:
    """Get current timestamp."""
    return time.time()


def datetime_from_timestamp(ts: float) -> datetime:
    """Convert timestamp to datetime."""
    return datetime.fromtimestamp(ts)


def timestamp_from_datetime(dt: datetime) -> float:
    """Convert datetime to timestamp."""
    return dt.timestamp()


def format_duration(seconds: float) -> str:
    """Format duration in seconds to human-readable string."""
    if seconds < 60:
        return f"{seconds:.2f}s"
    elif seconds < 3600:
        minutes = seconds / 60
        return f"{minutes:.1f}m"
    else:
        hours = seconds / 3600
        return f"{hours:.1f}h"


def safe_get(data: Dict[str, Any], *keys, default: Any = None) -> Any:
    """Safely get nested dictionary value."""
    result = data
    for key in keys:
        if isinstance(result, dict) and key in result:
            result = result[key]
        else:
            return default
    return result


def merge_dicts(*dicts: Dict[str, Any]) -> Dict[str, Any]:
    """Merge multiple dictionaries."""
    result = {}
    for d in dicts:
        result.update(d)
    return result


def chunk_list(items: list, chunk_size: int) -> list:
    """Split list into chunks of specified size."""
    for i in range(0, len(items), chunk_size):
        yield items[i:i + chunk_size]


def truncate_string(value: str, max_length: int = 100, suffix: str = "...") -> str:
    """Truncate string to max length."""
    if len(value) <= max_length:
        return value
    return value[:max_length - len(suffix)] + suffix

