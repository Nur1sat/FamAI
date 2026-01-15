"""Task service for business logic."""

from datetime import datetime, timezone
from typing import Optional, List
import math

from loguru import logger

from app.db.mongodb import get_database
from app.db.repositories.task_repo import task_repo
from app.db.repositories.contact_repo import contact_repo
from app.integrations.whatsapp.client import EvolutionAPIClient
from app.models.employee import EmployeeResponse
from app.models.task import (
    TaskCreate,
    TaskUpdate,
    TaskResponse,
    TaskListResponse,
    TaskStatus,
    TaskPriority,
    WorkLog,
)
from app.utils.pagination import get_skip_limit
from app.services.whatsapp_instance_service import get_or_create_instance_name


def _contact_to_employee(contact: dict) -> EmployeeResponse:
    return EmployeeResponse(
        id=contact["_id"],
        name=contact["name"],
        phone=contact["phone"],
        avatar=contact.get("avatar"),
    )


def _doc_to_response(doc: dict, assignee: Optional[EmployeeResponse] = None) -> TaskResponse:
    work_logs = [WorkLog(**wl) for wl in doc.get("work_logs", [])]
    return TaskResponse(
        id=doc["_id"],
        user_id=doc["user_id"],
        title=doc["title"],
        description=doc.get("description"),
        assignee=assignee,
        deadline=doc.get("deadline"),
        priority=TaskPriority(doc.get("priority", TaskPriority.MEDIUM.value)),
        status=TaskStatus(doc.get("status", TaskStatus.NEW.value)),
        result_format=doc.get("result_format"),
        tags=doc.get("tags", []),
        work_logs=work_logs,
        total_time_minutes=doc.get("total_time_minutes", 0),
        notification_sent=doc.get("notification_sent", False),
        completed_at=doc.get("completed_at"),
        created_at=doc["created_at"],
        updated_at=doc["updated_at"],
    )


async def _get_or_create_instance_name(user_id: str) -> Optional[str]:
    return await get_or_create_instance_name(user_id)


async def _send_task_notification(user_id: str, phone: str, task: TaskResponse) -> bool:
    """Send WhatsApp notification to assignee. Best-effort."""
    instance_name = await _get_or_create_instance_name(user_id)
    if not instance_name:
        return False

    client = EvolutionAPIClient(instance_name)
    deadline_str = task.deadline.astimezone(timezone.utc).strftime("%Y-%m-%d %H:%M UTC") if task.deadline else "—"

    message = (
        "🧩 Новая задача\n"
        f"• {task.title}\n"
        f"• Priority: {task.priority.value}\n"
        f"• Deadline: {deadline_str}\n"
        f"• Status: {task.status.value}\n"
    )

    try:
        await client.send_text_message(phone, message)
        await task_repo.set_notification_sent(task.id, user_id)
        return True
    except Exception as e:
        logger.warning(f"Failed to send WhatsApp task notification: {e}")
        return False


async def create_task(user_id: str, task_data: TaskCreate) -> Optional[TaskResponse]:
    """Create a new task and notify assignee."""
    assignee_contact = await contact_repo.find_by_id(task_data.assignee_id, user_id)
    if not assignee_contact:
        return None

    doc = await task_repo.create(user_id, task_data)
    assignee = _contact_to_employee(assignee_contact)
    task = _doc_to_response(doc, assignee)

    notification_sent = await _send_task_notification(user_id, assignee.phone, task)
    if notification_sent:
        task.notification_sent = True

    return task


async def get_task(task_id: str, user_id: str) -> Optional[TaskResponse]:
    """Get a task by ID."""
    doc = await task_repo.find_by_id(task_id, user_id)
    if not doc:
        return None

    assignee = None
    if doc.get("assignee_id"):
        contact = await contact_repo.find_by_id(doc["assignee_id"], user_id)
        if contact:
            assignee = _contact_to_employee(contact)

    return _doc_to_response(doc, assignee)


async def list_tasks(
    user_id: str,
    page: int = 1,
    page_size: int = 20,
    status: Optional[TaskStatus] = None,
    priority: Optional[TaskPriority] = None,
    assignee_id: Optional[str] = None,
    search: Optional[str] = None,
) -> TaskListResponse:
    """List tasks with pagination and optional filters."""
    skip, limit = get_skip_limit(page, page_size)

    total = await task_repo.count(user_id, status, priority, assignee_id, search)
    docs = await task_repo.find_by_user(user_id, status, priority, assignee_id, search, skip, limit)

    items: List[TaskResponse] = []
    for doc in docs:
        assignee = None
        if doc.get("assignee_id"):
            contact = await contact_repo.find_by_id(doc["assignee_id"], user_id)
            if contact:
                assignee = _contact_to_employee(contact)
        items.append(_doc_to_response(doc, assignee))

    total_pages = math.ceil(total / page_size) if page_size > 0 else 0
    return TaskListResponse(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )


async def update_task(task_id: str, user_id: str, update_data: TaskUpdate) -> Optional[TaskResponse]:
    """Update a task."""
    if update_data.assignee_id:
        assignee = await contact_repo.find_by_id(update_data.assignee_id, user_id)
        if not assignee:
            return None

    doc = await task_repo.update(task_id, user_id, update_data)
    if not doc:
        return None

    return await get_task(task_id, user_id)


async def update_status(task_id: str, user_id: str, status: TaskStatus) -> Optional[TaskResponse]:
    """Update task status."""
    doc = await task_repo.update_status(task_id, user_id, status)
    if not doc:
        return None
    return await get_task(task_id, user_id)


async def add_work_log(
    task_id: str,
    user_id: str,
    content: str,
    duration_minutes: Optional[int] = None,
) -> Optional[TaskResponse]:
    """Add work log entry."""
    doc = await task_repo.add_work_log(task_id, user_id, content, duration_minutes)
    if not doc:
        return None
    return await get_task(task_id, user_id)


async def delete_task(task_id: str, user_id: str) -> bool:
    """Delete a task."""
    return await task_repo.delete(task_id, user_id)


async def get_overdue_tasks(user_id: str, limit: int = 50) -> List[TaskResponse]:
    """Get overdue tasks."""
    docs = await task_repo.find_overdue(user_id, limit=limit)
    items: List[TaskResponse] = []
    for doc in docs:
        assignee = None
        if doc.get("assignee_id"):
            contact = await contact_repo.find_by_id(doc["assignee_id"], user_id)
            if contact:
                assignee = _contact_to_employee(contact)
        items.append(_doc_to_response(doc, assignee))
    return items


async def get_tasks_by_assignee(user_id: str, assignee_id: str, limit: int = 100) -> List[TaskResponse]:
    """Get tasks by assignee contact ID."""
    docs = await task_repo.find_by_assignee(user_id, assignee_id, limit=limit)
    assignee = None
    contact = await contact_repo.find_by_id(assignee_id, user_id)
    if contact:
        assignee = _contact_to_employee(contact)

    return [_doc_to_response(doc, assignee) for doc in docs]
