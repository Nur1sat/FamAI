"""Event repository for database operations."""
from datetime import datetime, timezone, timedelta
from typing import Optional, List

from bson import ObjectId

from app.db.mongodb import get_database
from app.models.event import EventCreate, EventUpdate, EventType


class EventRepository:
    """Repository for event database operations."""

    def __init__(self):
        self.collection_name = "events"

    @property
    def collection(self):
        return get_database()[self.collection_name]

    async def create(self, user_id: str, event_data: EventCreate) -> dict:
        """Create a new event."""
        event_id = str(ObjectId())
        now = datetime.now(timezone.utc)

        doc = {
            "_id": event_id,
            "user_id": user_id,
            "title": event_data.title,
            "description": event_data.description,
            "event_type": event_data.event_type.value,
            "start_date": event_data.start_date,
            "end_date": event_data.end_date,
            "all_day": event_data.all_day,
            "contact_ids": event_data.contact_ids,
            "location": event_data.location,
            "recurrence": event_data.recurrence.model_dump() if event_data.recurrence else None,
            "reminders": [r.model_dump() for r in event_data.reminders],
            "color": event_data.color,
            "tags": event_data.tags,
            "is_completed": False,
            "google_calendar_id": None,
            "created_at": now,
            "updated_at": now,
        }

        await self.collection.insert_one(doc)
        return doc

    async def find_by_id(self, event_id: str, user_id: str) -> Optional[dict]:
        """Find event by ID for specific user."""
        return await self.collection.find_one({
            "_id": event_id,
            "user_id": user_id,
        })

    async def find_by_date_range(
        self,
        user_id: str,
        start_date: datetime,
        end_date: datetime,
        event_type: Optional[EventType] = None,
        skip: int = 0,
        limit: int = 100,
    ) -> List[dict]:
        """Find events within a date range."""
        query = {
            "user_id": user_id,
            "start_date": {"$lte": end_date},
            "$or": [
                {"end_date": {"$gte": start_date}},
                {"end_date": None},
            ],
        }

        if event_type:
            query["event_type"] = event_type.value

        cursor = (
            self.collection.find(query)
            .sort("start_date", 1)
            .skip(skip)
            .limit(limit)
        )
        return await cursor.to_list(length=limit)

    async def find_upcoming(
        self,
        user_id: str,
        days: int = 7,
        limit: int = 20,
    ) -> List[dict]:
        """Find upcoming events."""
        now = datetime.now(timezone.utc)
        end_date = now + timedelta(days=days)

        query = {
            "user_id": user_id,
            "start_date": {"$gte": now, "$lte": end_date},
            "is_completed": False,
        }

        cursor = (
            self.collection.find(query)
            .sort("start_date", 1)
            .limit(limit)
        )
        return await cursor.to_list(length=limit)

    async def count(
        self,
        user_id: str,
        start_date: Optional[datetime] = None,
        end_date: Optional[datetime] = None,
    ) -> int:
        """Count events for a user."""
        query = {"user_id": user_id}

        if start_date and end_date:
            query["start_date"] = {"$gte": start_date, "$lte": end_date}

        return await self.collection.count_documents(query)

    async def update(self, event_id: str, user_id: str, update_data: EventUpdate) -> Optional[dict]:
        """Update an event."""
        update_dict = {}
        data = update_data.model_dump(exclude_unset=True)

        for key, value in data.items():
            if value is not None:
                if key == "event_type":
                    update_dict[key] = value.value if hasattr(value, "value") else value
                elif key == "recurrence" and value:
                    update_dict[key] = value
                elif key == "reminders" and value:
                    update_dict[key] = value
                else:
                    update_dict[key] = value

        if not update_dict:
            return await self.find_by_id(event_id, user_id)

        update_dict["updated_at"] = datetime.now(timezone.utc)

        result = await self.collection.find_one_and_update(
            {"_id": event_id, "user_id": user_id},
            {"$set": update_dict},
            return_document=True,
        )
        return result

    async def delete(self, event_id: str, user_id: str) -> bool:
        """Delete an event."""
        result = await self.collection.delete_one({
            "_id": event_id,
            "user_id": user_id,
        })
        return result.deleted_count > 0

    async def find_by_contact(self, user_id: str, contact_id: str, limit: int = 50) -> List[dict]:
        """Find events associated with a contact."""
        cursor = (
            self.collection.find({
                "user_id": user_id,
                "contact_ids": contact_id,
            })
            .sort("start_date", 1)
            .limit(limit)
        )
        return await cursor.to_list(length=limit)

    async def find_birthdays_this_month(self, user_id: str) -> List[dict]:
        """Find birthday events this month."""
        now = datetime.now(timezone.utc)
        start_of_month = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)

        if now.month == 12:
            end_of_month = now.replace(year=now.year + 1, month=1, day=1) - timedelta(seconds=1)
        else:
            end_of_month = now.replace(month=now.month + 1, day=1) - timedelta(seconds=1)

        query = {
            "user_id": user_id,
            "event_type": "birthday",
            "start_date": {"$gte": start_of_month, "$lte": end_of_month},
        }

        cursor = self.collection.find(query).sort("start_date", 1)
        return await cursor.to_list(length=100)


event_repo = EventRepository()
