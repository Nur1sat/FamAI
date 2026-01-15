"""Chat repository for database operations."""
from datetime import datetime, timezone
from typing import Optional, List

from bson import ObjectId

from app.db.mongodb import get_database


class ChatRepository:
    """Repository for chat database operations."""

    def __init__(self):
        self.collection_name = "chats"

    @property
    def collection(self):
        return get_database()[self.collection_name]

    async def create(self, user_id: str, contact_id: str, contact_data: dict) -> dict:
        """Create a new chat."""
        chat_id = str(ObjectId())
        now = datetime.now(timezone.utc)

        doc = {
            "_id": chat_id,
            "user_id": user_id,
            "contact_id": contact_id,
            "contact_name": contact_data.get("name", ""),
            "contact_phone": contact_data.get("phone", ""),
            "contact_avatar": contact_data.get("avatar"),
            "last_message": None,
            "last_message_at": None,
            "last_message_type": None,
            "last_message_is_from_me": None,
            "unread_count": 0,
            "is_pinned": False,
            "is_muted": False,
            "created_at": now,
            "updated_at": now,
        }

        await self.collection.insert_one(doc)
        return doc

    async def find_by_id(self, chat_id: str, user_id: str) -> Optional[dict]:
        """Find chat by ID for specific user."""
        return await self.collection.find_one({
            "_id": chat_id,
            "user_id": user_id,
        })

    async def find_by_contact(self, user_id: str, contact_id: str) -> Optional[dict]:
        """Find chat by contact ID."""
        return await self.collection.find_one({
            "user_id": user_id,
            "contact_id": contact_id,
        })

    async def get_or_create(self, user_id: str, contact_id: str, contact_data: dict) -> dict:
        """Get existing chat or create new one."""
        chat = await self.find_by_contact(user_id, contact_id)
        if chat:
            return chat
        return await self.create(user_id, contact_id, contact_data)

    async def find_by_user(
        self,
        user_id: str,
        skip: int = 0,
        limit: int = 50,
        unread_only: bool = False,
    ) -> List[dict]:
        """Find all chats for a user, ordered by last message."""
        query = {"user_id": user_id}
        if unread_only:
            query["unread_count"] = {"$gt": 0}

        cursor = (
            self.collection.find(query)
            .sort([("is_pinned", -1), ("last_message_at", -1)])
            .skip(skip)
            .limit(limit)
        )
        return await cursor.to_list(length=limit)

    async def count(self, user_id: str, unread_only: bool = False) -> int:
        """Count chats for a user."""
        query = {"user_id": user_id}
        if unread_only:
            query["unread_count"] = {"$gt": 0}
        return await self.collection.count_documents(query)

    async def update_last_message(
        self,
        chat_id: str,
        user_id: str,
        message: str,
        message_type: str,
        is_from_me: bool,
        timestamp: datetime,
    ) -> Optional[dict]:
        """Update last message info."""
        update = {
            "last_message": message[:100] if message else None,
            "last_message_at": timestamp,
            "last_message_type": message_type,
            "last_message_is_from_me": is_from_me,
            "updated_at": datetime.now(timezone.utc),
        }

        # If incoming message, increment unread count
        if not is_from_me:
            result = await self.collection.find_one_and_update(
                {"_id": chat_id, "user_id": user_id},
                {"$set": update, "$inc": {"unread_count": 1}},
                return_document=True,
            )
        else:
            result = await self.collection.find_one_and_update(
                {"_id": chat_id, "user_id": user_id},
                {"$set": update},
                return_document=True,
            )
        return result

    async def mark_as_read(self, chat_id: str, user_id: str) -> Optional[dict]:
        """Mark chat as read (reset unread count)."""
        result = await self.collection.find_one_and_update(
            {"_id": chat_id, "user_id": user_id},
            {"$set": {"unread_count": 0, "updated_at": datetime.now(timezone.utc)}},
            return_document=True,
        )
        return result

    async def pin_chat(self, chat_id: str, user_id: str, pinned: bool = True) -> Optional[dict]:
        """Pin or unpin a chat."""
        result = await self.collection.find_one_and_update(
            {"_id": chat_id, "user_id": user_id},
            {"$set": {"is_pinned": pinned, "updated_at": datetime.now(timezone.utc)}},
            return_document=True,
        )
        return result

    async def mute_chat(self, chat_id: str, user_id: str, muted: bool = True) -> Optional[dict]:
        """Mute or unmute a chat."""
        result = await self.collection.find_one_and_update(
            {"_id": chat_id, "user_id": user_id},
            {"$set": {"is_muted": muted, "updated_at": datetime.now(timezone.utc)}},
            return_document=True,
        )
        return result

    async def delete(self, chat_id: str, user_id: str) -> bool:
        """Delete a chat."""
        result = await self.collection.delete_one({
            "_id": chat_id,
            "user_id": user_id,
        })
        return result.deleted_count > 0


chat_repo = ChatRepository()
