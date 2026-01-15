"""Contact repository for database operations."""
from datetime import datetime, timezone
from typing import Optional, List

from bson import ObjectId

from app.db.mongodb import get_database
from app.models.contact import ContactCreate, ContactUpdate, ContactFilters, ContactSort


class ContactRepository:
    """Repository for contact database operations."""

    def __init__(self):
        self.collection_name = "contacts"

    @property
    def collection(self):
        return get_database()[self.collection_name]

    async def create(self, user_id: str, contact_data: ContactCreate) -> dict:
        """Create a new contact."""
        contact_id = str(ObjectId())
        now = datetime.now(timezone.utc)

        doc = {
            "_id": contact_id,
            "user_id": user_id,
            "name": contact_data.name,
            "phone": contact_data.phone,
            "email": contact_data.email,
            "avatar": contact_data.avatar,
            "birthday": contact_data.birthday.model_dump() if contact_data.birthday else None,
            "location": contact_data.location.model_dump() if contact_data.location else None,
            "company": contact_data.company,
            "position": contact_data.position,
            "tags": contact_data.tags,
            "closeness": contact_data.closeness.value,
            "family_status": contact_data.family_status.value,
            "interests": contact_data.interests,
            "notes": contact_data.notes,
            "warmth": {
                "status": "warm",
                "last_contact_date": None,
                "next_contact_date": None,
                "days_since_contact": None,
                "contact_frequency_days": contact_data.contact_frequency_days,
            },
            "debts": [],
            "auto_reply": contact_data.auto_reply.model_dump() if contact_data.auto_reply else None,
            "is_paused": False,
            "whatsapp_id": None,
            "created_at": now,
            "updated_at": now,
        }

        await self.collection.insert_one(doc)
        return doc

    async def find_by_id(self, contact_id: str, user_id: str) -> Optional[dict]:
        """Find contact by ID for specific user."""
        return await self.collection.find_one({
            "_id": contact_id,
            "user_id": user_id,
        })

    async def find_by_phone(self, phone: str, user_id: str) -> Optional[dict]:
        """Find contact by phone for specific user."""
        return await self.collection.find_one({
            "phone": phone,
            "user_id": user_id,
        })

    async def find_by_user(
        self,
        user_id: str,
        filters: Optional[ContactFilters] = None,
        sort: ContactSort = ContactSort.NAME_ASC,
        skip: int = 0,
        limit: int = 20,
    ) -> List[dict]:
        """Find all contacts for a user with filters and pagination."""
        query = {"user_id": user_id}

        if filters:
            if filters.search:
                query["$or"] = [
                    {"name": {"$regex": filters.search, "$options": "i"}},
                    {"phone": {"$regex": filters.search, "$options": "i"}},
                    {"email": {"$regex": filters.search, "$options": "i"}},
                    {"company": {"$regex": filters.search, "$options": "i"}},
                ]
            if filters.tags:
                query["tags"] = {"$in": filters.tags}
            if filters.warmth:
                query["warmth.status"] = filters.warmth.value
            if filters.closeness:
                query["closeness"] = filters.closeness.value
            if filters.is_paused is not None:
                query["is_paused"] = filters.is_paused

        sort_field, sort_order = self._parse_sort(sort)

        cursor = self.collection.find(query).sort(sort_field, sort_order).skip(skip).limit(limit)
        return await cursor.to_list(length=limit)

    async def count(self, user_id: str, filters: Optional[ContactFilters] = None) -> int:
        """Count contacts for a user with optional filters."""
        query = {"user_id": user_id}

        if filters:
            if filters.search:
                query["$or"] = [
                    {"name": {"$regex": filters.search, "$options": "i"}},
                    {"phone": {"$regex": filters.search, "$options": "i"}},
                    {"email": {"$regex": filters.search, "$options": "i"}},
                    {"company": {"$regex": filters.search, "$options": "i"}},
                ]
            if filters.tags:
                query["tags"] = {"$in": filters.tags}
            if filters.warmth:
                query["warmth.status"] = filters.warmth.value
            if filters.closeness:
                query["closeness"] = filters.closeness.value
            if filters.is_paused is not None:
                query["is_paused"] = filters.is_paused

        return await self.collection.count_documents(query)

    async def update(self, contact_id: str, user_id: str, update_data: ContactUpdate) -> Optional[dict]:
        """Update a contact."""
        update_dict = {}
        data = update_data.model_dump(exclude_unset=True)

        for key, value in data.items():
            if value is not None:
                if key == "birthday" and value:
                    update_dict["birthday"] = value
                elif key == "location" and value:
                    update_dict["location"] = value
                elif key == "auto_reply" and value:
                    update_dict["auto_reply"] = value
                elif key == "closeness":
                    update_dict["closeness"] = value.value if hasattr(value, "value") else value
                elif key == "family_status":
                    update_dict["family_status"] = value.value if hasattr(value, "value") else value
                else:
                    update_dict[key] = value

        if not update_dict:
            return await self.find_by_id(contact_id, user_id)

        update_dict["updated_at"] = datetime.now(timezone.utc)

        result = await self.collection.find_one_and_update(
            {"_id": contact_id, "user_id": user_id},
            {"$set": update_dict},
            return_document=True,
        )
        return result

    async def delete(self, contact_id: str, user_id: str) -> bool:
        """Delete a contact."""
        result = await self.collection.delete_one({
            "_id": contact_id,
            "user_id": user_id,
        })
        return result.deleted_count > 0

    async def update_warmth(self, contact_id: str, user_id: str, warmth_data: dict) -> Optional[dict]:
        """Update warmth status for a contact."""
        warmth_data["updated_at"] = datetime.now(timezone.utc)

        result = await self.collection.find_one_and_update(
            {"_id": contact_id, "user_id": user_id},
            {"$set": {"warmth": warmth_data, "updated_at": warmth_data["updated_at"]}},
            return_document=True,
        )
        return result

    async def add_debt(self, contact_id: str, user_id: str, debt: dict) -> Optional[dict]:
        """Add a debt to contact."""
        debt["id"] = str(ObjectId())
        debt["created_at"] = datetime.now(timezone.utc)

        result = await self.collection.find_one_and_update(
            {"_id": contact_id, "user_id": user_id},
            {
                "$push": {"debts": debt},
                "$set": {"updated_at": datetime.now(timezone.utc)},
            },
            return_document=True,
        )
        return result

    async def update_whatsapp_id(self, contact_id: str, user_id: str, whatsapp_id: str) -> Optional[dict]:
        """Update WhatsApp ID for a contact."""
        result = await self.collection.find_one_and_update(
            {"_id": contact_id, "user_id": user_id},
            {"$set": {"whatsapp_id": whatsapp_id, "updated_at": datetime.now(timezone.utc)}},
            return_document=True,
        )
        return result

    def _parse_sort(self, sort: ContactSort) -> tuple[str, int]:
        """Parse sort enum to field and order."""
        sort_map = {
            ContactSort.NAME_ASC: ("name", 1),
            ContactSort.NAME_DESC: ("name", -1),
            ContactSort.CREATED_ASC: ("created_at", 1),
            ContactSort.CREATED_DESC: ("created_at", -1),
            ContactSort.LAST_CONTACT_ASC: ("warmth.last_contact_date", 1),
            ContactSort.LAST_CONTACT_DESC: ("warmth.last_contact_date", -1),
        }
        return sort_map.get(sort, ("name", 1))


contact_repo = ContactRepository()
