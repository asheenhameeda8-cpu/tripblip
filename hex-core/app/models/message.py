"""Message models for hex-core."""
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
from enum import Enum


class MessageRole(str, Enum):
    """Message role enumeration."""
    SYSTEM = "system"
    USER = "user"
    ASSISTANT = "assistant"


class MessageType(str, Enum):
    """Message type enumeration."""
    TEXT = "text"
    STREAMING = "streaming"
    TOOL_CALL = "tool_call"
    TOOL_RESULT = "tool_result"


class Message(BaseModel):
    """Message model."""
    message_id: str = Field(..., description="Unique message identifier")
    session_id: str = Field(..., description="Session identifier")
    role: MessageRole = Field(..., description="Message role")
    content: str = Field(..., description="Message content")
    message_type: MessageType = Field(default=MessageType.TEXT)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    tokens: Optional[int] = Field(None, description="Token count")
    metadata: Dict[str, Any] = Field(default_factory=dict)
    
    class Config:
        use_enum_values = True


class MessageCreate(BaseModel):
    """Model for creating a new message."""
    session_id: Optional[str] = None
    content: str = Field(..., min_length=1, max_length=4000)
    role: MessageRole = Field(default=MessageRole.USER)
    metadata: Dict[str, Any] = Field(default_factory=dict)


class MessageResponse(BaseModel):
    """Model for message response."""
    success: bool
    message: Message
    request_id: str

