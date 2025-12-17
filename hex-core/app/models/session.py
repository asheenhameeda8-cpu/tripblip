"""Session models for hex-core."""
from pydantic import BaseModel, Field
from typing import Optional, Dict, Any
from datetime import datetime
from enum import Enum


class SessionStatus(str, Enum):
    """Session status enumeration."""
    ACTIVE = "active"
    EXPIRED = "expired"
    TERMINATED = "terminated"


class Session(BaseModel):
    """Session model."""
    session_id: str = Field(..., description="Unique session identifier")
    user_id: Optional[str] = Field(None, description="User identifier")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    expires_at: Optional[datetime] = Field(None, description="Session expiration time")
    status: SessionStatus = Field(default=SessionStatus.ACTIVE)
    metadata: Dict[str, Any] = Field(default_factory=dict, description="Additional session data")
    
    class Config:
        use_enum_values = True


class SessionCreate(BaseModel):
    """Model for creating a new session."""
    user_id: Optional[str] = None
    expires_in: int = Field(default=3600, description="Session expiration in seconds")
    metadata: Dict[str, Any] = Field(default_factory=dict)


class SessionUpdate(BaseModel):
    """Model for updating a session."""
    metadata: Optional[Dict[str, Any]] = None
    status: Optional[SessionStatus] = None

