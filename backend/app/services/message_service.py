"""Message service for business logic."""
from typing import Optional, List
from datetime import datetime, timezone

from app.db.repositories.message_repo import message_repo
from app.db.repositories.chat_repo import chat_repo
from app.ai.analyzer import analyze_message
from app.models.message import (
    MessageCreate,
    MessageResponse,
    MessageListResponse,
    MessageType,
    MessageStatus,
    MediaInfo,
    AIAnalysis,
)
from app.services import chat_service


def doc_to_response(doc: dict) -> MessageResponse:
    """Convert database document to response model."""
    media = None
    if doc.get("media"):
        media = MediaInfo(**doc["media"])

    ai_analysis = None
    if doc.get("ai_analysis"):
        ai_analysis = AIAnalysis(**doc["ai_analysis"])

    return MessageResponse(
        id=doc["_id"],
        chat_id=doc["chat_id"],
        contact_id=doc["contact_id"],
        user_id=doc["user_id"],
        content=doc["content"],
        message_type=MessageType(doc["message_type"]),
        media=media,
        is_from_me=doc["is_from_me"],
        status=MessageStatus(doc.get("status", "sent")),
        reply_to_id=doc.get("reply_to_id"),
        whatsapp_message_id=doc.get("whatsapp_message_id"),
        ai_analysis=ai_analysis,
        ai_generated=doc.get("ai_generated", False),
        timestamp=doc["timestamp"],
        created_at=doc["created_at"],
    )


async def create_message(
    user_id: str,
    chat_id: str,
    content: str,
    message_type: MessageType = MessageType.TEXT,
    media: Optional[dict] = None,
    wa_payload: Optional[dict] = None,
    reply_to_id: Optional[str] = None,
    whatsapp_message_id: Optional[str] = None,
    ai_generated: bool = False,
    is_from_me: bool = True,
    timestamp: Optional[datetime] = None,
) -> Optional[MessageResponse]:
    """Create a new message."""
    # Get chat to verify ownership and get contact_id
    chat = await chat_repo.find_by_id(chat_id, user_id)
    if not chat:
        return None

    contact_id = chat["contact_id"]
    now = datetime.now(timezone.utc)
    ts = timestamp or now

    doc = await message_repo.create(
        chat_id=chat_id,
        contact_id=contact_id,
        user_id=user_id,
        content=content,
        message_type=message_type,
        is_from_me=is_from_me,
        media=media,
        wa_payload=wa_payload,
        reply_to_id=reply_to_id,
        whatsapp_message_id=whatsapp_message_id,
        ai_generated=ai_generated,
        timestamp=ts,
    )

    # Update chat's last message
    await chat_service.update_last_message(
        chat_id=chat_id,
        user_id=user_id,
        message=content,
        message_type=message_type.value,
        is_from_me=is_from_me,
        timestamp=ts,
    )

    return doc_to_response(doc)


async def get_message(message_id: str) -> Optional[MessageResponse]:
    """Get a message by ID."""
    doc = await message_repo.find_by_id(message_id)
    if not doc:
        return None
    return doc_to_response(doc)


async def list_messages(
    chat_id: str,
    user_id: str,
    limit: int = 50,
    before: Optional[datetime] = None,
    after: Optional[datetime] = None,
) -> MessageListResponse:
    """List messages for a chat with cursor-based pagination."""
    # Verify chat ownership
    chat = await chat_repo.find_by_id(chat_id, user_id)
    if not chat:
        return MessageListResponse(items=[], total=0, has_more=False, cursor=None)

    total = await message_repo.count_by_chat(chat_id)
    docs = await message_repo.find_by_chat(chat_id, limit + 1, before, after)

    has_more = len(docs) > limit
    if has_more:
        docs = docs[:limit]

    items = [doc_to_response(doc) for doc in docs]

    cursor = None
    if items:
        cursor = items[0].timestamp.isoformat() if before else items[-1].timestamp.isoformat()

    return MessageListResponse(
        items=items,
        total=total,
        has_more=has_more,
        cursor=cursor,
    )


async def update_message_status(message_id: str, status: MessageStatus) -> Optional[MessageResponse]:
    """Update message status."""
    doc = await message_repo.update_status(message_id, status)
    if not doc:
        return None
    return doc_to_response(doc)


async def update_ai_analysis(message_id: str, analysis: dict) -> Optional[MessageResponse]:
    """Update AI analysis for a message."""
    doc = await message_repo.update_ai_analysis(message_id, analysis)
    if not doc:
        return None
    return doc_to_response(doc)


async def create_incoming_message(
    user_id: str,
    contact_id: str,
    content: str,
    message_type: MessageType = MessageType.TEXT,
    media: Optional[dict] = None,
    wa_payload: Optional[dict] = None,
    whatsapp_message_id: Optional[str] = None,
) -> Optional[MessageResponse]:
    """Create an incoming message from a contact."""
    # Get or create chat for this contact
    chat = await chat_service.get_or_create_chat(user_id, contact_id)
    if not chat:
        return None

    message = await create_message(
        user_id=user_id,
        chat_id=chat.id,
        content=content,
        message_type=message_type,
        media=media,
        wa_payload=wa_payload,
        whatsapp_message_id=whatsapp_message_id,
        is_from_me=False,
    )
    if not message:
        return None

    # Best-effort AI analysis for incoming text messages
    if message_type == MessageType.TEXT and content:
        analysis = await analyze_message(content)
        ai_analysis = {
            "sentiment": analysis.get("sentiment"),
            "intent": analysis.get("intent"),
            "entities": analysis.get("entities", []),
            "summary": None,
            "suggested_reply": None,
            "is_urgent": bool(analysis.get("sos") or analysis.get("fraud")),
            "is_sos": bool(analysis.get("sos")),
        }
        updated = await message_repo.update_ai_analysis(message.id, ai_analysis)
        if updated:
            return doc_to_response(updated)

    return message


async def get_recent_outgoing_messages(
    contact_id: str,
    user_id: str,
    limit: int = 200,
) -> List[MessageResponse]:
    """Get recent outgoing messages for style learning."""
    docs = await message_repo.get_recent_messages(contact_id, user_id, limit)
    return [doc_to_response(doc) for doc in docs]
