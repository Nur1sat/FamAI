"""Event models."""
from datetime import datetime, date
from typing import Optional, List
from enum import Enum

from pydantic import BaseModel, Field


class EventType(str, Enum):
    """Event types."""
    BIRTHDAY = "birthday"
    MEETING = "meeting"
    REMINDER = "reminder"
    CALL = "call"
    CUSTOM = "custom"


class RecurrenceType(str, Enum):
    """Recurrence types."""
    NONE = "none"
    DAILY = "daily"
    WEEKLY = "weekly"
    MONTHLY = "monthly"
    YEARLY = "yearly"


class Recurrence(BaseModel):
    """Recurrence settings."""
    type: RecurrenceType = RecurrenceType.NONE
    interval: int = 1  # Every N days/weeks/months/years
    end_date: Optional[datetime] = None
    count: Optional[int] = None  # Number of occurrences


class Reminder(BaseModel):
    """Reminder settings."""
    enabled: bool = True
    days_before: int = 0
    hours_before: int = 1
    minutes_before: int = 0
    notification_type: str = "push"  # push, email, sms, whatsapp


class EventCreate(BaseModel):
    """Schema for creating an event."""
    title: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = None
    event_type: EventType = EventType.CUSTOM

    start_date: datetime
    end_date: Optional[datetime] = None
    all_day: bool = False

    contact_ids: List[str] = Field(default_factory=list)
    location: Optional[str] = None

    recurrence: Optional[Recurrence] = None
    reminders: List[Reminder] = Field(default_factory=list)

    color: Optional[str] = None
    tags: List[str] = Field(default_factory=list)


class EventUpdate(BaseModel):
    """Schema for updating an event."""
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = None
    event_type: Optional[EventType] = None

    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    all_day: Optional[bool] = None

    contact_ids: Optional[List[str]] = None
    location: Optional[str] = None

    recurrence: Optional[Recurrence] = None
    reminders: Optional[List[Reminder]] = None

    color: Optional[str] = None
    tags: Optional[List[str]] = None

    is_completed: Optional[bool] = None


class EventResponse(BaseModel):
    """Schema for event response."""
    id: str
    user_id: str
    title: str
    description: Optional[str] = None
    event_type: EventType

    start_date: datetime
    end_date: Optional[datetime] = None
    all_day: bool = False

    contact_ids: List[str] = Field(default_factory=list)
    contact_names: List[str] = Field(default_factory=list)
    location: Optional[str] = None

    recurrence: Optional[Recurrence] = None
    reminders: List[Reminder] = Field(default_factory=list)

    color: Optional[str] = None
    tags: List[str] = Field(default_factory=list)

    is_completed: bool = False
    google_calendar_id: Optional[str] = None

    created_at: datetime
    updated_at: datetime


class EventListResponse(BaseModel):
    """Schema for event list response."""
    items: List[EventResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


class BirthdayResponse(BaseModel):
    """Schema for birthday response."""
    contact_id: str
    contact_name: str
    contact_avatar: Optional[str] = None
    birthday_date: date
    age: Optional[int] = None
    days_until: int
