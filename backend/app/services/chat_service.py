"""Chat service for business logic."""
from typing import Optional, List
from datetime import datetime
import math

from app.db.repositories.chat_repo import chat_repo
from app.db.repositories.contact_repo import contact_repo
from app.models.chat import ChatResponse, ChatListResponse
from app.utils.pagination import get_skip_limit


def doc_to_response(doc: dict) -> ChatResponse:
    """Convert database document to response model."""
    return ChatResponse(
        id=doc["_id"],
        user_id=doc["user_id"],
        contact_id=doc["contact_id"],
        contact_name=doc.get("contact_name", ""),
        contact_phone=doc.get("contact_phone", ""),
        contact_avatar=doc.get("contact_avatar"),
        last_message=doc.get("last_message"),
        last_message_at=doc.get("last_message_at"),
        last_message_type=doc.get("last_message_type"),
        last_message_is_from_me=doc.get("last_message_is_from_me"),
        unread_count=doc.get("unread_count", 0),
        is_pinned=doc.get("is_pinned", False),
        is_muted=doc.get("is_muted", False),
        created_at=doc["created_at"],
        updated_at=doc["updated_at"],
    )


async def get_chat(chat_id: str, user_id: str) -> Optional[ChatResponse]:
    """Get a chat by ID."""
    doc = await chat_repo.find_by_id(chat_id, user_id)
    if not doc:
        return None
    return doc_to_response(doc)


async def get_or_create_chat(user_id: str, contact_id: str) -> Optional[ChatResponse]:
    """Get existing chat or create new one for a contact."""
    # Get contact data
    contact = await contact_repo.find_by_id(contact_id, user_id)
    if not contact:
        return None

    contact_data = {
        "name": contact["name"],
        "phone": contact["phone"],
        "avatar": contact.get("avatar"),
    }

    doc = await chat_repo.get_or_create(user_id, contact_id, contact_data)
    return doc_to_response(doc)


async def list_chats(
    user_id: str,
    page: int = 1,
    page_size: int = 50,
    unread_only: bool = False,
) -> ChatListResponse:
    """List chats with pagination."""
    skip, limit = get_skip_limit(page, page_size)

    total = await chat_repo.count(user_id, unread_only)
    docs = await chat_repo.find_by_user(user_id, skip, limit, unread_only)

    items = [doc_to_response(doc) for doc in docs]
    total_pages = math.ceil(total / page_size) if page_size > 0 else 0

    return ChatListResponse(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )


async def mark_as_read(chat_id: str, user_id: str) -> Optional[ChatResponse]:
    """Mark a chat as read."""
    doc = await chat_repo.mark_as_read(chat_id, user_id)
    if not doc:
        return None
    return doc_to_response(doc)


async def pin_chat(chat_id: str, user_id: str, pinned: bool = True) -> Optional[ChatResponse]:
    """Pin or unpin a chat."""
    doc = await chat_repo.pin_chat(chat_id, user_id, pinned)
    if not doc:
        return None
    return doc_to_response(doc)


async def mute_chat(chat_id: str, user_id: str, muted: bool = True) -> Optional[ChatResponse]:
    """Mute or unmute a chat."""
    doc = await chat_repo.mute_chat(chat_id, user_id, muted)
    if not doc:
        return None
    return doc_to_response(doc)


async def update_last_message(
    chat_id: str,
    user_id: str,
    message: str,
    message_type: str,
    is_from_me: bool,
    timestamp: datetime,
) -> Optional[ChatResponse]:
    """Update the last message in a chat."""
    doc = await chat_repo.update_last_message(
        chat_id, user_id, message, message_type, is_from_me, timestamp
    )
    if not doc:
        return None
    return doc_to_response(doc)


async def delete_chat(chat_id: str, user_id: str) -> bool:
    """Delete a chat."""
    return await chat_repo.delete(chat_id, user_id)


async def get_total_unread(user_id: str) -> int:
    """Get total unread message count for a user."""
    return await chat_repo.count(user_id, unread_only=True)
