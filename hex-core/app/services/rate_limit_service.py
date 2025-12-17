"""Rate limiting service for hex-core."""
import time
from typing import Dict, Tuple
from collections import defaultdict
from ..logging_config import get_logger

logger = get_logger("hex-core.ratelimit")


class RateLimitService:
    """In-memory rate limiting service."""
    
    def __init__(self):
        self.requests: Dict[str, list] = defaultdict(list)
        self.cleanup_interval = 3600  # 1 hour
        self.last_cleanup = time.time()
    
    def _cleanup_old_entries(self):
        """Remove old entries to prevent memory leaks."""
        current_time = time.time()
        if current_time - self.last_cleanup < self.cleanup_interval:
            return
        
        cutoff_time = current_time - 3600  # Keep last hour
        for key in list(self.requests.keys()):
            self.requests[key] = [
                timestamp for timestamp in self.requests[key]
                if timestamp > cutoff_time
            ]
            if not self.requests[key]:
                del self.requests[key]
        
        self.last_cleanup = current_time
    
    def check_rate_limit(
        self,
        identifier: str,
        max_requests: int = 100,
        window_seconds: int = 60
    ) -> Tuple[bool, int]:
        """
        Check if request is within rate limit.
        
        Returns:
            (allowed, remaining_requests)
        """
        self._cleanup_old_entries()
        
        current_time = time.time()
        cutoff_time = current_time - window_seconds
        
        # Clean old requests for this identifier
        self.requests[identifier] = [
            timestamp for timestamp in self.requests[identifier]
            if timestamp > cutoff_time
        ]
        
        # Check limit
        request_count = len(self.requests[identifier])
        if request_count >= max_requests:
            return False, 0
        
        # Add current request
        self.requests[identifier].append(current_time)
        remaining = max_requests - request_count - 1
        
        return True, remaining
    
    def reset_rate_limit(self, identifier: str):
        """Reset rate limit for an identifier."""
        if identifier in self.requests:
            del self.requests[identifier]
            logger.info("Rate limit reset", identifier=identifier)


# Global rate limit instance
rate_limit_service = RateLimitService()

