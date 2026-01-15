"""Employee models."""

from typing import Optional

from pydantic import BaseModel, Field


class EmployeeCreate(BaseModel):
    """Schema for creating an employee (based on an existing contact)."""

    contact_id: str = Field(..., min_length=1)


class EmployeeResponse(BaseModel):
    """Schema for employee response."""

    id: str
    name: str
    phone: str
    avatar: Optional[str] = None

