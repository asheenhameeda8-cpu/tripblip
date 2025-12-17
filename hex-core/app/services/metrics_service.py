"""Metrics service for hex-core."""
from prometheus_client import Counter, Histogram, Gauge
from typing import Optional
from ..logging_config import get_logger

logger = get_logger("hex-core.metrics")


class MetricsService:
    """Service for collecting and exposing metrics."""
    
    def __init__(self):
        # Request metrics
        self.request_counter = Counter(
            "hex_core_requests_total",
            "Total number of requests",
            ["method", "endpoint", "status"]
        )
        
        self.request_duration = Histogram(
            "hex_core_request_duration_seconds",
            "Request duration in seconds",
            ["method", "endpoint"]
        )
        
        # AI metrics
        self.ai_requests = Counter(
            "hex_core_ai_requests_total",
            "Total AI requests",
            ["model", "status"]
        )
        
        self.ai_tokens = Counter(
            "hex_core_ai_tokens_total",
            "Total AI tokens used",
            ["model", "type"]
        )
        
        # Session metrics
        self.active_sessions = Gauge(
            "hex_core_active_sessions",
            "Number of active sessions"
        )
        
        # Cache metrics
        self.cache_hits = Counter(
            "hex_core_cache_hits_total",
            "Total cache hits"
        )
        
        self.cache_misses = Counter(
            "hex_core_cache_misses_total",
            "Total cache misses"
        )
    
    def record_request(self, method: str, endpoint: str, status: int, duration: float):
        """Record request metrics."""
        self.request_counter.labels(method=method, endpoint=endpoint, status=str(status)).inc()
        self.request_duration.labels(method=method, endpoint=endpoint).observe(duration)
    
    def record_ai_request(self, model: str, status: str):
        """Record AI request."""
        self.ai_requests.labels(model=model, status=status).inc()
    
    def record_ai_tokens(self, model: str, token_type: str, count: int):
        """Record AI token usage."""
        self.ai_tokens.labels(model=model, type=token_type).inc(count)
    
    def update_active_sessions(self, count: int):
        """Update active sessions count."""
        self.active_sessions.set(count)
    
    def record_cache_hit(self):
        """Record cache hit."""
        self.cache_hits.inc()
    
    def record_cache_miss(self):
        """Record cache miss."""
        self.cache_misses.inc()


# Global metrics instance
metrics_service = MetricsService()

