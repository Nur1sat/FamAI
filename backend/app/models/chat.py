"""Chat models."""
from datetime import datetime
from typing import Optional, List
from enum import Enum

from pydantic import BaseModel, Field


class ChatCreate(BaseModel):
    """Schema for creating a chat."""
    contact_id: str


class ChatResponse(BaseModel):
    """Schema for chat response."""
    id: str
    user_id: str
    contact_id: str
    contact_name: str
    contact_phone: str
    contact_avatar: Optional[str] = None

    last_message: Optional[str] = None
    last_message_at: Optional[datetime] = None
    last_message_type: Optional[str] = None
    last_message_is_from_me: Optional[bool] = None

    unread_count: int = 0
    is_pinned: bool = False
    is_muted: bool = False

    created_at: datetime
    updated_at: datetime


class ChatListResponse(BaseModel):
    """Schema for paginated chat list response."""
    items: List[ChatResponse]
    total: int
    page: int
    page_size: int
    total_pages: int
