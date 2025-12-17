"""Logger utilities for hex-core."""
import functools
from typing import Callable, Any
from ..logging_config import get_logger

logger = get_logger("hex-core.logger_utils")


def log_function_call(func: Callable) -> Callable:
    """Decorator to log function calls."""
    @functools.wraps(func)
    async def async_wrapper(*args, **kwargs):
        logger.debug("Function called", function=func.__name__, args=args, kwargs=kwargs)
        try:
            result = await func(*args, **kwargs)
            logger.debug("Function completed", function=func.__name__)
            return result
        except Exception as e:
            logger.error("Function error", function=func.__name__, error=str(e))
            raise
    
    @functools.wraps(func)
    def sync_wrapper(*args, **kwargs):
        logger.debug("Function called", function=func.__name__, args=args, kwargs=kwargs)
        try:
            result = func(*args, **kwargs)
            logger.debug("Function completed", function=func.__name__)
            return result
        except Exception as e:
            logger.error("Function error", function=func.__name__, error=str(e))
            raise
    
    import asyncio
    if asyncio.iscoroutinefunction(func):
        return async_wrapper
    return sync_wrapper


def log_execution_time(func: Callable) -> Callable:
    """Decorator to log function execution time."""
    import time
    
    @functools.wraps(func)
    async def async_wrapper(*args, **kwargs):
        start = time.time()
        try:
            result = await func(*args, **kwargs)
            duration = time.time() - start
            logger.info("Function execution time", function=func.__name__, duration_ms=duration * 1000)
            return result
        except Exception as e:
            duration = time.time() - start
            logger.error("Function error", function=func.__name__, error=str(e), duration_ms=duration * 1000)
            raise
    
    @functools.wraps(func)
    def sync_wrapper(*args, **kwargs):
        start = time.time()
        try:
            result = func(*args, **kwargs)
            duration = time.time() - start
            logger.info("Function execution time", function=func.__name__, duration_ms=duration * 1000)
            return result
        except Exception as e:
            duration = time.time() - start
            logger.error("Function error", function=func.__name__, error=str(e), duration_ms=duration * 1000)
            raise
    
    import asyncio
    if asyncio.iscoroutinefunction(func):
        return async_wrapper
    return sync_wrapper

