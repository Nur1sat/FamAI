"""Message repository for database operations."""
from datetime import datetime, timezone
from typing import Optional, List

from bson import ObjectId

from app.db.mongodb import get_database
from app.models.message import MessageCreate, MessageType, MessageStatus


class MessageRepository:
    """Repository for message database operations."""

    def __init__(self):
        self.collection_name = "messages"

    @property
    def collection(self):
        return get_database()[self.collection_name]

    async def create(
        self,
        chat_id: str,
        contact_id: str,
        user_id: str,
        content: str,
        message_type: MessageType,
        is_from_me: bool,
        media: Optional[dict] = None,
        wa_payload: Optional[dict] = None,
        reply_to_id: Optional[str] = None,
        whatsapp_message_id: Optional[str] = None,
        ai_generated: bool = False,
        timestamp: Optional[datetime] = None,
    ) -> dict:
        """Create a new message."""
        message_id = str(ObjectId())
        now = datetime.now(timezone.utc)
        ts = timestamp or now

        doc: dict = {
            "_id": message_id,
            "chat_id": chat_id,
            "contact_id": contact_id,
            "user_id": user_id,
            "content": content,
            "message_type": message_type.value,
            "media": media,
            "wa_payload": wa_payload if isinstance(wa_payload, dict) and wa_payload else None,
            "is_from_me": is_from_me,
            "status": MessageStatus.SENT.value if is_from_me else MessageStatus.DELIVERED.value,
            "reply_to_id": reply_to_id,
            "ai_analysis": None,
            "ai_generated": ai_generated,
            "timestamp": ts,
            "created_at": ts,
        }
        # Keep the field absent unless we have a payload (so DB doesn't fill with nulls everywhere).
        if doc["wa_payload"] is None:
            doc.pop("wa_payload", None)
        # Important: keep the field absent when unknown so the sparse unique index
        # on whatsapp_message_id doesn't treat NULL as a duplicated value.
        if isinstance(whatsapp_message_id, str) and whatsapp_message_id.strip():
            doc["whatsapp_message_id"] = whatsapp_message_id.strip()

        await self.collection.insert_one(doc)
        return doc

    async def find_by_id(self, message_id: str) -> Optional[dict]:
        """Find message by ID."""
        return await self.collection.find_one({"_id": message_id})

    async def find_by_whatsapp_id(self, whatsapp_message_id: str) -> Optional[dict]:
        """Find message by WhatsApp message ID."""
        return await self.collection.find_one({"whatsapp_message_id": whatsapp_message_id})

    async def find_by_chat(
        self,
        chat_id: str,
        limit: int = 50,
        before: Optional[datetime] = None,
        after: Optional[datetime] = None,
    ) -> List[dict]:
        """Find messages for a chat with pagination."""
        query = {"chat_id": chat_id}

        if before:
            query["timestamp"] = {"$lt": before}
        elif after:
            query["timestamp"] = {"$gt": after}

        cursor = (
            self.collection.find(query)
            .sort("timestamp", -1)
            .limit(limit)
        )
        messages = await cursor.to_list(length=limit)
        return list(reversed(messages))  # Return in chronological order

    async def count_by_chat(self, chat_id: str) -> int:
        """Count messages in a chat."""
        return await self.collection.count_documents({"chat_id": chat_id})

    async def update_status(self, message_id: str, status: MessageStatus) -> Optional[dict]:
        """Update message status."""
        result = await self.collection.find_one_and_update(
            {"_id": message_id},
            {"$set": {"status": status.value}},
            return_document=True,
        )
        return result

    async def update_delivery_info(
        self,
        message_id: str,
        *,
        status: Optional[MessageStatus] = None,
        whatsapp_message_id: Optional[str] = None,
    ) -> Optional[dict]:
        """Update delivery fields for a message."""
        update: dict = {}
        if status is not None:
            update["status"] = status.value
        if isinstance(whatsapp_message_id, str) and whatsapp_message_id.strip():
            update["whatsapp_message_id"] = whatsapp_message_id.strip()

        if not update:
            return await self.find_by_id(message_id)

        result = await self.collection.find_one_and_update(
            {"_id": message_id},
            {"$set": update},
            return_document=True,
        )
        return result

    async def update_ai_analysis(self, message_id: str, analysis: dict) -> Optional[dict]:
        """Update AI analysis for a message."""
        result = await self.collection.find_one_and_update(
            {"_id": message_id},
            {"$set": {"ai_analysis": analysis}},
            return_document=True,
        )
        return result

    async def delete_by_chat(self, chat_id: str) -> int:
        """Delete all messages in a chat."""
        result = await self.collection.delete_many({"chat_id": chat_id})
        return result.deleted_count

    async def get_recent_messages(
        self,
        contact_id: str,
        user_id: str,
        limit: int = 200,
    ) -> List[dict]:
        """Get recent messages for style learning."""
        cursor = (
            self.collection.find({
                "contact_id": contact_id,
                "user_id": user_id,
                "is_from_me": True,
            })
            .sort("timestamp", -1)
            .limit(limit)
        )
        return await cursor.to_list(length=limit)


message_repo = MessageRepository()
