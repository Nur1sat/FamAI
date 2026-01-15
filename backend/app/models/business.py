"""Business module models."""

from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, Field


class BusinessCreate(BaseModel):
    """Schema for creating/updating a business profile."""

    name: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = None
    industry: Optional[str] = None
    address: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    website: Optional[str] = None
    tags: List[str] = Field(default_factory=list)


class BusinessUpdate(BaseModel):
    """Schema for partial update of a business profile."""

    name: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = None
    industry: Optional[str] = None
    address: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    website: Optional[str] = None
    tags: Optional[List[str]] = None


class BusinessResponse(BaseModel):
    """Schema for business profile response."""

    user_id: str
    name: str
    description: Optional[str] = None
    industry: Optional[str] = None
    address: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    website: Optional[str] = None
    tags: List[str] = Field(default_factory=list)
    created_at: datetime
    updated_at: datetime


class ProductCreate(BaseModel):
    """Schema for creating a product."""

    name: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = None
    price: float = Field(..., ge=0)
    currency: str = Field(default="USD", min_length=3, max_length=3)
    sku: Optional[str] = None
    active: bool = True
    tags: List[str] = Field(default_factory=list)


class ProductUpdate(BaseModel):
    """Schema for updating a product."""

    name: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = None
    price: Optional[float] = Field(None, ge=0)
    currency: Optional[str] = Field(None, min_length=3, max_length=3)
    sku: Optional[str] = None
    active: Optional[bool] = None
    tags: Optional[List[str]] = None


class ProductResponse(BaseModel):
    """Schema for product response."""

    id: str
    user_id: str
    name: str
    description: Optional[str] = None
    price: float
    currency: str
    sku: Optional[str] = None
    active: bool = True
    tags: List[str] = Field(default_factory=list)
    created_at: datetime
    updated_at: datetime


class OrderItem(BaseModel):
    """Order item."""

    product_id: Optional[str] = None
    name: str
    quantity: int = Field(..., ge=1)
    price: float = Field(..., ge=0)
    currency: str = Field(default="USD", min_length=3, max_length=3)


class OrderCreate(BaseModel):
    """Schema for creating an order."""

    contact_id: Optional[str] = None
    items: List[OrderItem] = Field(default_factory=list)
    status: str = Field(default="new", max_length=50)
    notes: Optional[str] = None


class OrderUpdate(BaseModel):
    """Schema for updating an order."""

    items: Optional[List[OrderItem]] = None
    status: Optional[str] = Field(None, max_length=50)
    notes: Optional[str] = None


class OrderResponse(BaseModel):
    """Schema for order response."""

    id: str
    user_id: str
    contact_id: Optional[str] = None
    items: List[OrderItem] = Field(default_factory=list)
    status: str
    total: float
    currency: str
    notes: Optional[str] = None
    created_at: datetime
    updated_at: datetime

