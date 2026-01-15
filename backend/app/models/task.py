"""Task models for Boss Mode."""
from datetime import datetime
from typing import Optional, List
from enum import Enum

from pydantic import BaseModel, Field


class TaskStatus(str, Enum):
    """Task status options."""
    NEW = "new"
    IN_PROGRESS = "in_progress"
    DONE = "done"
    CANCELLED = "cancelled"


class TaskPriority(str, Enum):
    """Task priority levels."""
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    SOS = "sos"


class WorkLog(BaseModel):
    """Work log entry."""
    id: Optional[str] = None
    content: str
    duration_minutes: Optional[int] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now())


class EmployeeInfo(BaseModel):
    """Employee information (from contacts)."""
    contact_id: str
    name: str
    phone: str
    avatar: Optional[str] = None


class TaskCreate(BaseModel):
    """Schema for creating a task."""
    title: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = None

    assignee_id: str  # Contact ID of the employee
    deadline: Optional[datetime] = None
    priority: TaskPriority = TaskPriority.MEDIUM

    result_format: Optional[str] = None  # Expected result format
    tags: List[str] = Field(default_factory=list)


class TaskUpdate(BaseModel):
    """Schema for updating a task."""
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = None

    assignee_id: Optional[str] = None
    deadline: Optional[datetime] = None
    priority: Optional[TaskPriority] = None

    result_format: Optional[str] = None
    tags: Optional[List[str]] = None

    status: Optional[TaskStatus] = None


class TaskResponse(BaseModel):
    """Schema for task response."""
    id: str
    user_id: str
    title: str
    description: Optional[str] = None

    assignee: Optional[EmployeeInfo] = None
    deadline: Optional[datetime] = None
    priority: TaskPriority

    status: TaskStatus = TaskStatus.NEW
    result_format: Optional[str] = None
    tags: List[str] = Field(default_factory=list)

    work_logs: List[WorkLog] = Field(default_factory=list)
    total_time_minutes: int = 0

    notification_sent: bool = False
    completed_at: Optional[datetime] = None

    created_at: datetime
    updated_at: datetime


class TaskListResponse(BaseModel):
    """Schema for task list response."""
    items: List[TaskResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


class AddWorkLogRequest(BaseModel):
    """Request to add work log."""
    content: str
    duration_minutes: Optional[int] = None
