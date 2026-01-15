"""Task routes."""

from typing import Optional, List

from fastapi import APIRouter, HTTPException, Query, status
from pydantic import BaseModel

from app.api.deps import CurrentUser
from app.models.task import (
    TaskCreate,
    TaskUpdate,
    TaskResponse,
    TaskListResponse,
    TaskStatus,
    TaskPriority,
    AddWorkLogRequest,
)
from app.services import task_service

router = APIRouter()


class UpdateStatusRequest(BaseModel):
    """Request to update task status."""

    status: TaskStatus


@router.get("", response_model=TaskListResponse)
async def list_tasks(
    current_user: CurrentUser,
    status_filter: Optional[TaskStatus] = Query(None, alias="status"),
    priority: Optional[TaskPriority] = None,
    assignee_id: Optional[str] = None,
    search: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
):
    """List tasks for current user."""
    return await task_service.list_tasks(
        user_id=current_user.id,
        page=page,
        page_size=page_size,
        status=status_filter,
        priority=priority,
        assignee_id=assignee_id,
        search=search,
    )


@router.post("", response_model=TaskResponse, status_code=status.HTTP_201_CREATED)
async def create_task(
    current_user: CurrentUser,
    task_data: TaskCreate,
):
    """Create a new task."""
    task = await task_service.create_task(current_user.id, task_data)
    if not task:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Assignee not found",
        )
    return task


@router.get("/overdue", response_model=List[TaskResponse])
async def get_overdue_tasks(
    current_user: CurrentUser,
    limit: int = Query(50, ge=1, le=200),
):
    """Get overdue tasks."""
    return await task_service.get_overdue_tasks(current_user.id, limit=limit)


@router.get("/employee/{employee_id}", response_model=List[TaskResponse])
async def get_tasks_by_employee(
    current_user: CurrentUser,
    employee_id: str,
    limit: int = Query(100, ge=1, le=500),
):
    """Get tasks by assignee (employee/contact) ID."""
    return await task_service.get_tasks_by_assignee(current_user.id, employee_id, limit=limit)


@router.get("/{task_id}", response_model=TaskResponse)
async def get_task(
    current_user: CurrentUser,
    task_id: str,
):
    """Get a task by ID."""
    task = await task_service.get_task(task_id, current_user.id)
    if not task:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found")
    return task


@router.put("/{task_id}", response_model=TaskResponse)
async def update_task(
    current_user: CurrentUser,
    task_id: str,
    update_data: TaskUpdate,
):
    """Update a task."""
    task = await task_service.update_task(task_id, current_user.id, update_data)
    if not task:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found")
    return task


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_task(
    current_user: CurrentUser,
    task_id: str,
):
    """Delete a task."""
    deleted = await task_service.delete_task(task_id, current_user.id)
    if not deleted:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found")
    return None


@router.post("/{task_id}/status", response_model=TaskResponse)
async def update_task_status(
    current_user: CurrentUser,
    task_id: str,
    request: UpdateStatusRequest,
):
    """Update task status."""
    task = await task_service.update_status(task_id, current_user.id, request.status)
    if not task:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found")
    return task


@router.post("/{task_id}/log", response_model=TaskResponse)
async def add_task_work_log(
    current_user: CurrentUser,
    task_id: str,
    request: AddWorkLogRequest,
):
    """Add work log entry to a task."""
    task = await task_service.add_work_log(
        task_id,
        current_user.id,
        content=request.content,
        duration_minutes=request.duration_minutes,
    )
    if not task:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found")
    return task

