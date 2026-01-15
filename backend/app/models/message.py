"""Message models."""
from datetime import datetime
from typing import Optional, List
from enum import Enum

from pydantic import BaseModel, Field


class MessageType(str, Enum):
    """Message types."""
    TEXT = "text"
    IMAGE = "image"
    AUDIO = "audio"
    VIDEO = "video"
    DOCUMENT = "document"
    STICKER = "sticker"
    LOCATION = "location"
    CONTACT = "contact"


class MessageStatus(str, Enum):
    """Message delivery status."""
    PENDING = "pending"
    SENT = "sent"
    DELIVERED = "delivered"
    READ = "read"
    FAILED = "failed"


class MediaInfo(BaseModel):
    """Media information for messages."""
    url: Optional[str] = None
    mime_type: Optional[str] = None
    filename: Optional[str] = None
    size: Optional[int] = None
    duration: Optional[int] = None  # For audio/video
    thumbnail_url: Optional[str] = None


class AIAnalysis(BaseModel):
    """AI analysis of a message."""
    sentiment: Optional[str] = None  # positive, negative, neutral
    intent: Optional[str] = None
    entities: List[str] = Field(default_factory=list)
    summary: Optional[str] = None
    suggested_reply: Optional[str] = None
    is_urgent: bool = False
    is_sos: bool = False


class MessageCreate(BaseModel):
    """Schema for creating a message."""
    chat_id: str
    content: str
    message_type: MessageType = MessageType.TEXT
    media: Optional[MediaInfo] = None
    reply_to_id: Optional[str] = None


class MessageResponse(BaseModel):
    """Schema for message response."""
    id: str
    chat_id: str
    contact_id: str
    user_id: str

    content: str
    message_type: MessageType
    media: Optional[MediaInfo] = None

    is_from_me: bool
    status: MessageStatus = MessageStatus.SENT

    reply_to_id: Optional[str] = None
    whatsapp_message_id: Optional[str] = None

    ai_analysis: Optional[AIAnalysis] = None
    ai_generated: bool = False

    timestamp: datetime
    created_at: datetime


class MessageListResponse(BaseModel):
    """Schema for message list response."""
    items: List[MessageResponse]
    total: int
    has_more: bool
    cursor: Optional[str] = None
