"""Chat routes."""
from typing import Optional
from datetime import datetime

from fastapi import APIRouter, HTTPException, status, Query

from app.api.deps import CurrentUser
from app.models.chat import ChatResponse, ChatListResponse
from app.models.message import MessageCreate, MessageResponse, MessageListResponse, MessageType
from app.services import chat_service, message_service

router = APIRouter()


@router.get("", response_model=ChatListResponse)
async def list_chats(
    current_user: CurrentUser,
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=100),
    unread_only: bool = False,
):
    """List all chats for the current user."""
    return await chat_service.list_chats(
        user_id=current_user.id,
        page=page,
        page_size=page_size,
        unread_only=unread_only,
    )


@router.get("/unread-count")
async def get_unread_count(current_user: CurrentUser):
    """Get total unread message count."""
    count = await chat_service.get_total_unread(current_user.id)
    return {"unread_count": count}


@router.get("/{chat_id}", response_model=ChatResponse)
async def get_chat(
    current_user: CurrentUser,
    chat_id: str,
):
    """Get a chat by ID."""
    chat = await chat_service.get_chat(chat_id, current_user.id)
    if not chat:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chat not found",
        )
    return chat


@router.post("/{chat_id}/read", response_model=ChatResponse)
async def mark_chat_as_read(
    current_user: CurrentUser,
    chat_id: str,
):
    """Mark a chat as read."""
    chat = await chat_service.mark_as_read(chat_id, current_user.id)
    if not chat:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chat not found",
        )
    return chat


@router.post("/{chat_id}/pin", response_model=ChatResponse)
async def pin_chat(
    current_user: CurrentUser,
    chat_id: str,
):
    """Pin a chat."""
    chat = await chat_service.pin_chat(chat_id, current_user.id, pinned=True)
    if not chat:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chat not found",
        )
    return chat


@router.post("/{chat_id}/unpin", response_model=ChatResponse)
async def unpin_chat(
    current_user: CurrentUser,
    chat_id: str,
):
    """Unpin a chat."""
    chat = await chat_service.pin_chat(chat_id, current_user.id, pinned=False)
    if not chat:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chat not found",
        )
    return chat


@router.post("/{chat_id}/mute", response_model=ChatResponse)
async def mute_chat(
    current_user: CurrentUser,
    chat_id: str,
):
    """Mute a chat."""
    chat = await chat_service.mute_chat(chat_id, current_user.id, muted=True)
    if not chat:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chat not found",
        )
    return chat


@router.post("/{chat_id}/unmute", response_model=ChatResponse)
async def unmute_chat(
    current_user: CurrentUser,
    chat_id: str,
):
    """Unmute a chat."""
    chat = await chat_service.mute_chat(chat_id, current_user.id, muted=False)
    if not chat:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chat not found",
        )
    return chat


@router.delete("/{chat_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_chat(
    current_user: CurrentUser,
    chat_id: str,
):
    """Delete a chat and all its messages."""
    deleted = await chat_service.delete_chat(chat_id, current_user.id)
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chat not found",
        )
    return None


@router.get("/{chat_id}/messages", response_model=MessageListResponse)
async def get_messages(
    current_user: CurrentUser,
    chat_id: str,
    limit: int = Query(50, ge=1, le=100),
    before: Optional[str] = None,
    after: Optional[str] = None,
):
    """Get messages for a chat with cursor-based pagination."""
    before_dt = datetime.fromisoformat(before) if before else None
    after_dt = datetime.fromisoformat(after) if after else None

    return await message_service.list_messages(
        chat_id=chat_id,
        user_id=current_user.id,
        limit=limit,
        before=before_dt,
        after=after_dt,
    )


@router.post("/{chat_id}/messages", response_model=MessageResponse, status_code=status.HTTP_201_CREATED)
async def send_message(
    current_user: CurrentUser,
    chat_id: str,
    message_data: MessageCreate,
):
    """Send a message in a chat."""
    if message_data.chat_id != chat_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Chat ID in path and body must match",
        )

    message = await message_service.create_message(
        user_id=current_user.id,
        chat_id=chat_id,
        content=message_data.content,
        message_type=message_data.message_type,
        media=message_data.media.model_dump() if message_data.media else None,
        reply_to_id=message_data.reply_to_id,
    )

    if not message:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chat not found",
        )

    # Broadcast to WebSocket connections
    from app.api.v1.websocket import broadcast_new_message
    await broadcast_new_message(current_user.id, message.model_dump())

    return message


@router.post("/contact/{contact_id}", response_model=ChatResponse)
async def get_or_create_chat_for_contact(
    current_user: CurrentUser,
    contact_id: str,
):
    """Get or create a chat for a specific contact."""
    chat = await chat_service.get_or_create_chat(current_user.id, contact_id)
    if not chat:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Contact not found",
        )
    return chat
