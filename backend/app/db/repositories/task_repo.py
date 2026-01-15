"""Task repository for database operations."""

from datetime import datetime, timezone
from typing import Optional, List

from bson import ObjectId

from app.db.mongodb import get_database
from app.models.task import TaskCreate, TaskUpdate, TaskStatus, TaskPriority


class TaskRepository:
    """Repository for task database operations."""

    def __init__(self):
        self.collection_name = "tasks"

    @property
    def collection(self):
        return get_database()[self.collection_name]

    async def create(self, user_id: str, task_data: TaskCreate) -> dict:
        """Create a new task."""
        task_id = str(ObjectId())
        now = datetime.now(timezone.utc)

        doc = {
            "_id": task_id,
            "user_id": user_id,
            "title": task_data.title,
            "description": task_data.description,
            "assignee_id": task_data.assignee_id,
            "deadline": task_data.deadline,
            "priority": task_data.priority.value,
            "status": TaskStatus.NEW.value,
            "result_format": task_data.result_format,
            "tags": task_data.tags,
            "work_logs": [],
            "total_time_minutes": 0,
            "notification_sent": False,
            "completed_at": None,
            "created_at": now,
            "updated_at": now,
        }

        await self.collection.insert_one(doc)
        return doc

    async def find_by_id(self, task_id: str, user_id: str) -> Optional[dict]:
        """Find task by ID for specific user."""
        return await self.collection.find_one({"_id": task_id, "user_id": user_id})

    async def find_by_user(
        self,
        user_id: str,
        status: Optional[TaskStatus] = None,
        priority: Optional[TaskPriority] = None,
        assignee_id: Optional[str] = None,
        search: Optional[str] = None,
        skip: int = 0,
        limit: int = 20,
    ) -> List[dict]:
        """Find tasks for a user with optional filters."""
        query: dict = {"user_id": user_id}

        if status:
            query["status"] = status.value
        if priority:
            query["priority"] = priority.value
        if assignee_id:
            query["assignee_id"] = assignee_id
        if search:
            query["$or"] = [
                {"title": {"$regex": search, "$options": "i"}},
                {"description": {"$regex": search, "$options": "i"}},
                {"tags": {"$in": [search]}},
            ]

        cursor = (
            self.collection.find(query)
            .sort("created_at", -1)
            .skip(skip)
            .limit(limit)
        )
        return await cursor.to_list(length=limit)

    async def count(
        self,
        user_id: str,
        status: Optional[TaskStatus] = None,
        priority: Optional[TaskPriority] = None,
        assignee_id: Optional[str] = None,
        search: Optional[str] = None,
    ) -> int:
        """Count tasks for a user with optional filters."""
        query: dict = {"user_id": user_id}

        if status:
            query["status"] = status.value
        if priority:
            query["priority"] = priority.value
        if assignee_id:
            query["assignee_id"] = assignee_id
        if search:
            query["$or"] = [
                {"title": {"$regex": search, "$options": "i"}},
                {"description": {"$regex": search, "$options": "i"}},
                {"tags": {"$in": [search]}},
            ]

        return await self.collection.count_documents(query)

    async def update(self, task_id: str, user_id: str, update_data: TaskUpdate) -> Optional[dict]:
        """Update a task."""
        data = update_data.model_dump(exclude_unset=True)
        update_dict: dict = {}

        for key, value in data.items():
            if value is None:
                continue
            if key == "priority":
                update_dict["priority"] = value.value if hasattr(value, "value") else value
            elif key == "status":
                update_dict["status"] = value.value if hasattr(value, "value") else value
                if update_dict["status"] == TaskStatus.DONE.value:
                    update_dict["completed_at"] = datetime.now(timezone.utc)
                else:
                    update_dict["completed_at"] = None
            else:
                update_dict[key] = value

        if not update_dict:
            return await self.find_by_id(task_id, user_id)

        update_dict["updated_at"] = datetime.now(timezone.utc)

        return await self.collection.find_one_and_update(
            {"_id": task_id, "user_id": user_id},
            {"$set": update_dict},
            return_document=True,
        )

    async def delete(self, task_id: str, user_id: str) -> bool:
        """Delete a task."""
        result = await self.collection.delete_one({"_id": task_id, "user_id": user_id})
        return result.deleted_count > 0

    async def update_status(self, task_id: str, user_id: str, status: TaskStatus) -> Optional[dict]:
        """Update task status."""
        now = datetime.now(timezone.utc)
        update_dict = {
            "status": status.value,
            "updated_at": now,
        }
        if status == TaskStatus.DONE:
            update_dict["completed_at"] = now
        else:
            update_dict["completed_at"] = None

        return await self.collection.find_one_and_update(
            {"_id": task_id, "user_id": user_id},
            {"$set": update_dict},
            return_document=True,
        )

    async def add_work_log(
        self,
        task_id: str,
        user_id: str,
        content: str,
        duration_minutes: Optional[int] = None,
    ) -> Optional[dict]:
        """Add a work log entry to a task."""
        now = datetime.now(timezone.utc)
        log = {
            "id": str(ObjectId()),
            "content": content,
            "duration_minutes": duration_minutes,
            "created_at": now,
        }

        update_ops: dict = {
            "$push": {"work_logs": log},
            "$set": {"updated_at": now},
        }
        if duration_minutes:
            update_ops["$inc"] = {"total_time_minutes": duration_minutes}

        return await self.collection.find_one_and_update(
            {"_id": task_id, "user_id": user_id},
            update_ops,
            return_document=True,
        )

    async def set_notification_sent(self, task_id: str, user_id: str) -> Optional[dict]:
        """Mark task notification as sent."""
        return await self.collection.find_one_and_update(
            {"_id": task_id, "user_id": user_id},
            {"$set": {"notification_sent": True, "updated_at": datetime.now(timezone.utc)}},
            return_document=True,
        )

    async def find_overdue(self, user_id: str, limit: int = 50) -> List[dict]:
        """Find overdue tasks for a user."""
        now = datetime.now(timezone.utc)
        query = {
            "user_id": user_id,
            "deadline": {"$ne": None, "$lt": now},
            "status": {"$nin": [TaskStatus.DONE.value, TaskStatus.CANCELLED.value]},
        }

        cursor = (
            self.collection.find(query)
            .sort("deadline", 1)
            .limit(limit)
        )
        return await cursor.to_list(length=limit)

    async def find_by_assignee(self, user_id: str, assignee_id: str, limit: int = 100) -> List[dict]:
        """Find tasks by assignee."""
        cursor = (
            self.collection.find({"user_id": user_id, "assignee_id": assignee_id})
            .sort("created_at", -1)
            .limit(limit)
        )
        return await cursor.to_list(length=limit)


task_repo = TaskRepository()

