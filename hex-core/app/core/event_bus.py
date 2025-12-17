"""Event bus for hex-core."""
from typing import Callable, Dict, List, Any
from enum import Enum
import asyncio
from ..logging_config import get_logger

logger = get_logger("hex-core.events")


class EventType(str, Enum):
    """Event type enumeration."""
    SESSION_CREATED = "session.created"
    SESSION_UPDATED = "session.updated"
    SESSION_DELETED = "session.deleted"
    MESSAGE_CREATED = "message.created"
    AI_RESPONSE = "ai.response"
    ERROR = "error"


class EventBus:
    """Simple event bus for pub/sub."""
    
    def __init__(self):
        self.subscribers: Dict[str, List[Callable]] = {}
    
    def subscribe(self, event_type: EventType, handler: Callable):
        """Subscribe to an event type."""
        if event_type not in self.subscribers:
            self.subscribers[event_type] = []
        
        self.subscribers[event_type].append(handler)
        logger.info("Event subscriber added", event_type=event_type)
    
    def unsubscribe(self, event_type: EventType, handler: Callable):
        """Unsubscribe from an event type."""
        if event_type in self.subscribers:
            if handler in self.subscribers[event_type]:
                self.subscribers[event_type].remove(handler)
                logger.info("Event subscriber removed", event_type=event_type)
    
    async def publish(self, event_type: EventType, data: Dict[str, Any]):
        """Publish an event."""
        if event_type not in self.subscribers:
            return
        
        logger.debug("Event published", event_type=event_type, data=data)
        
        # Call all subscribers asynchronously
        tasks = [
            handler(data) if asyncio.iscoroutinefunction(handler) else asyncio.create_task(asyncio.to_thread(handler, data))
            for handler in self.subscribers[event_type]
        ]
        
        if tasks:
            await asyncio.gather(*tasks, return_exceptions=True)


# Global event bus instance
event_bus = EventBus()

