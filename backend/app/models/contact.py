"""Contact models."""
from datetime import datetime, date
from typing import Optional, List
from enum import Enum

from pydantic import BaseModel, Field


class WarmthStatus(str, Enum):
    """Warmth status levels."""
    HOT = "hot"
    WARM = "warm"
    COLD = "cold"
    FROZEN = "frozen"


class Closeness(str, Enum):
    """Closeness levels."""
    INNER_CIRCLE = "inner_circle"
    CLOSE = "close"
    REGULAR = "regular"
    DISTANT = "distant"


class FamilyStatus(str, Enum):
    """Family status options."""
    SINGLE = "single"
    MARRIED = "married"
    DIVORCED = "divorced"
    WIDOWED = "widowed"
    RELATIONSHIP = "relationship"
    UNKNOWN = "unknown"


class Birthday(BaseModel):
    """Birthday information."""
    day: int = Field(..., ge=1, le=31)
    month: int = Field(..., ge=1, le=12)
    year: Optional[int] = Field(None, ge=1900, le=2100)


class Location(BaseModel):
    """Location information."""
    city: Optional[str] = None
    country: Optional[str] = None
    address: Optional[str] = None
    timezone: Optional[str] = None


class Warmth(BaseModel):
    """Warmth tracking."""
    status: WarmthStatus = WarmthStatus.WARM
    last_contact_date: Optional[datetime] = None
    next_contact_date: Optional[datetime] = None
    days_since_contact: Optional[int] = None
    contact_frequency_days: int = 30


class Debt(BaseModel):
    """Debt record."""
    id: Optional[str] = None
    amount: float
    currency: str = "KZT"
    description: Optional[str] = None
    direction: str = Field(..., pattern="^(i_owe|they_owe)$")
    created_at: datetime = Field(default_factory=lambda: datetime.now())
    settled: bool = False
    settled_at: Optional[datetime] = None


class AutoReplySettings(BaseModel):
    """Auto-reply settings for contact."""
    enabled: bool = False
    style: Optional[str] = None  # "formal", "casual", "friendly"
    language: str = "ru"
    max_delay_seconds: int = 60


class ContactCreate(BaseModel):
    """Schema for creating a contact."""
    name: str = Field(..., min_length=1, max_length=200)
    phone: str = Field(..., pattern=r"^\+[1-9]\d{6,14}$")
    email: Optional[str] = None
    avatar: Optional[str] = None

    birthday: Optional[Birthday] = None
    location: Optional[Location] = None

    company: Optional[str] = None
    position: Optional[str] = None

    tags: List[str] = Field(default_factory=list)
    closeness: Closeness = Closeness.REGULAR
    family_status: FamilyStatus = FamilyStatus.UNKNOWN

    interests: List[str] = Field(default_factory=list)
    notes: Optional[str] = None

    auto_reply: Optional[AutoReplySettings] = None
    contact_frequency_days: int = 30


class ContactUpdate(BaseModel):
    """Schema for updating a contact."""
    name: Optional[str] = Field(None, min_length=1, max_length=200)
    phone: Optional[str] = Field(None, pattern=r"^\+[1-9]\d{6,14}$")
    email: Optional[str] = None
    avatar: Optional[str] = None

    birthday: Optional[Birthday] = None
    location: Optional[Location] = None

    company: Optional[str] = None
    position: Optional[str] = None

    tags: Optional[List[str]] = None
    closeness: Optional[Closeness] = None
    family_status: Optional[FamilyStatus] = None

    interests: Optional[List[str]] = None
    notes: Optional[str] = None

    auto_reply: Optional[AutoReplySettings] = None
    contact_frequency_days: Optional[int] = None

    is_paused: Optional[bool] = None


class ContactResponse(BaseModel):
    """Schema for contact response."""
    id: str
    user_id: str
    name: str
    phone: str
    email: Optional[str] = None
    avatar: Optional[str] = None

    birthday: Optional[Birthday] = None
    location: Optional[Location] = None

    company: Optional[str] = None
    position: Optional[str] = None

    tags: List[str] = Field(default_factory=list)
    closeness: Closeness = Closeness.REGULAR
    family_status: FamilyStatus = FamilyStatus.UNKNOWN

    interests: List[str] = Field(default_factory=list)
    notes: Optional[str] = None

    warmth: Warmth = Field(default_factory=Warmth)
    debts: List[Debt] = Field(default_factory=list)

    auto_reply: Optional[AutoReplySettings] = None

    is_paused: bool = False
    whatsapp_id: Optional[str] = None

    created_at: datetime
    updated_at: datetime


class ContactListResponse(BaseModel):
    """Schema for paginated contact list response."""
    items: List[ContactResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


class ContactFilters(BaseModel):
    """Filters for contact list."""
    search: Optional[str] = None
    tags: Optional[List[str]] = None
    warmth: Optional[WarmthStatus] = None
    closeness: Optional[Closeness] = None
    is_paused: Optional[bool] = None


class ContactSort(str, Enum):
    """Sort options for contacts."""
    NAME_ASC = "name_asc"
    NAME_DESC = "name_desc"
    CREATED_ASC = "created_at_asc"
    CREATED_DESC = "created_at_desc"
    LAST_CONTACT_ASC = "last_contact_asc"
    LAST_CONTACT_DESC = "last_contact_desc"
