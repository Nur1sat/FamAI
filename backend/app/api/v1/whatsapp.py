"""WhatsApp integration routes."""
from typing import Optional, Dict, Any
from datetime import datetime, timezone

import asyncio
from fastapi import APIRouter, HTTPException, status, Request, BackgroundTasks
from pydantic import BaseModel
from loguru import logger
import httpx

from app.api.deps import CurrentUser
from app.db.mongodb import get_database
from app.integrations.whatsapp.client import EvolutionAPIClient
from app.integrations.whatsapp.webhook import process_webhook
from app.core.config import settings
from app.services.whatsapp_history_service import import_history_from_whatsapp
from app.services.whatsapp_sync_service import sync_contacts_from_whatsapp

router = APIRouter()


class WhatsAppStatus(BaseModel):
    """WhatsApp connection status response."""
    connected: bool
    state: str
    instance_name: Optional[str] = None
    phone_number: Optional[str] = None


class WhatsAppStats(BaseModel):
    """Basic WhatsApp usage stats for UI."""
    messages_sent_today: int = 0
    messages_received_today: int = 0
    total_contacts_synced: int = 0
    last_sync_at: Optional[datetime] = None


class SendMessageRequest(BaseModel):
    """Request to send a WhatsApp message."""
    phone: str
    message: str


class ImportHistoryRequest(BaseModel):
    """Request to import historic WhatsApp messages from Evolution DB."""
    days: Optional[int] = None
    # Set to 0 to import all available chats.
    max_chats: int = 0
    # Set to 0 to import all available messages per chat (can be very large).
    max_messages_per_chat: int = 0


class SyncNowRequest(BaseModel):
    """Request to (re)sync contacts + full chat history in background."""
    days: Optional[int] = None
    max_chats: int = 0
    max_messages_per_chat: int = 0


async def get_user_instance(user_id: str) -> Optional[dict]:
    """Get WhatsApp instance for a user."""
    db = get_database()
    return await db.whatsapp_instances.find_one({"user_id": user_id})


async def create_or_get_instance(user_id: str) -> str:
    """Create or get WhatsApp instance for a user."""
    db = get_database()
    instance = await db.whatsapp_instances.find_one({"user_id": user_id})

    if instance:
        return instance["instance_name"]

    # Create new instance name based on user_id
    instance_name = f"famai_{user_id[:8]}"

    # Create in Evolution API
    client = EvolutionAPIClient(instance_name)
    try:
        await client.create_instance()
    except Exception as e:
        logger.error(f"Failed to create Evolution instance: {e}")
        # Instance might already exist, continue

    # Save to database
    now = datetime.now(timezone.utc)
    await db.whatsapp_instances.insert_one({
        "user_id": user_id,
        "instance_name": instance_name,
        "connection_state": "disconnected",
        "created_at": now,
        "updated_at": now,
    })

    return instance_name


@router.get("/status", response_model=WhatsAppStatus)
async def get_whatsapp_status(current_user: CurrentUser):
    """Get WhatsApp connection status."""
    instance = await get_user_instance(current_user.id)

    if not instance:
        return WhatsAppStatus(
            connected=False,
            state="not_configured",
        )

    instance_name = instance["instance_name"]
    client = EvolutionAPIClient(instance_name)

    try:
        state_response = await client.get_connection_state()
        state = state_response.get("instance", {}).get("state", "disconnected")

        # If already connected, ensure contacts + history import is kicked off at least once.
        # This covers the common case where the instance is already "open" when the backend restarts
        # (so we won't receive a fresh connection.update webhook).
        if state == "open":
            db = get_database()
            doc = await db.whatsapp_instances.find_one({"instance_name": instance_name})
            if isinstance(doc, dict):
                if not doc.get("last_contacts_sync_at"):
                    asyncio.create_task(
                        sync_contacts_from_whatsapp(
                            user_id=current_user.id,
                            instance_name=instance_name,
                            min_interval_minutes=0,
                        )
                    )
                if not doc.get("last_history_import_at"):
                    asyncio.create_task(
                        import_history_from_whatsapp(
                            user_id=current_user.id,
                            instance_name=instance_name,
                            days=None,
                            # Import everything by default in dev; limits can be applied via /import-history if needed.
                            max_chats=0,
                            max_messages_per_chat=0,
                            min_interval_hours=24,
                        )
                    )

        return WhatsAppStatus(
            connected=state == "open",
            state=state,
            instance_name=instance_name,
        )
    except Exception as e:
        logger.error(f"Failed to get connection state: {e}")
        return WhatsAppStatus(
            connected=False,
            state="error",
            instance_name=instance_name,
        )


@router.get("/qr")
async def get_qr_code(current_user: CurrentUser):
    """Get QR code for WhatsApp connection."""
    if not settings.EVOLUTION_API_KEY:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="WhatsApp integration is not configured",
        )

    instance_name = await create_or_get_instance(current_user.id)
    client = EvolutionAPIClient(instance_name)

    try:
        # Trigger QR generation/connection attempt.
        try:
            result = await client.get_qr_code()
        except httpx.HTTPStatusError as e:
            # Best-effort recovery: (re)create instance and retry connect once.
            if e.response.status_code in {404, 409}:
                try:
                    await client.create_instance()
                except Exception:
                    pass
                result = await client.get_qr_code()
            else:
                raise

        # If Evolution doesn't return QR directly, it usually sends it via webhook.
        # Poll briefly for the stored QR to appear.
        db = get_database()
        qr_value: Optional[str] = None
        last_error_message: Optional[str] = None
        for _ in range(20):  # ~10s
            doc = await db.whatsapp_instances.find_one({"instance_name": instance_name})
            qr_value = doc.get("last_qr_code") if doc else None
            last_error_message = doc.get("last_error_message") if doc else None
            if isinstance(qr_value, str) and qr_value.strip():
                break
            await asyncio.sleep(0.5)

        # Fallback: try to extract from direct response (varies by Evolution version).
        if not (isinstance(qr_value, str) and qr_value.strip()):
            qr_candidate = None
            if isinstance(result, dict):
                qr_candidate = (
                    result.get("base64")
                    or result.get("qr_code")
                    or result.get("qrCode")
                    or result.get("code")  # Evolution may return the raw QR payload as `code`
                    or result.get("qrcode")
                )
                if isinstance(qr_candidate, dict):
                    qr_candidate = qr_candidate.get("base64") or qr_candidate.get("code") or qr_candidate.get("qr")
            if isinstance(qr_candidate, str) and qr_candidate.strip():
                qr_value = qr_candidate

        if not (isinstance(qr_value, str) and qr_value.strip()):
            extra = ""
            if isinstance(last_error_message, str) and last_error_message.strip():
                extra = f" Last error from Evolution: {last_error_message}"
            else:
                # Best-effort diagnostics directly from Evolution (helps when webhooks are not enabled/working).
                try:
                    instance_info = await client.get_instance_info()
                    row: Optional[dict] = None
                    if isinstance(instance_info, list) and instance_info and isinstance(instance_info[0], dict):
                        row = instance_info[0]
                    elif isinstance(instance_info, dict):
                        row = instance_info

                    if isinstance(row, dict):
                        reason = row.get("disconnectionReasonCode") or row.get("reason") or row.get("statusReason")
                        obj = row.get("disconnectionObject") or row.get("disconnection") or row.get("error")

                        details_parts: list[str] = []
                        if reason is not None:
                            details_parts.append(f"reason={reason}")
                        if obj is not None:
                            txt = str(obj)
                            if len(txt) > 600:
                                txt = txt[:600] + "…"
                            details_parts.append(f"details={txt}")

                        if details_parts:
                            extra = " Evolution details: " + " ".join(details_parts)
                except Exception:
                    pass
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail=(
                    "Evolution API did not provide a QR code. Ensure the Evolution container can connect to WhatsApp and try again."
                    + extra
                ),
            )

        return {
            "qr_code": qr_value,
            "pairingCode": result.get("pairingCode") if isinstance(result, dict) else None,
            "instance_name": instance_name,
            "count": result.get("count") if isinstance(result, dict) else None,
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.warning(f"Failed to get QR code: {e}")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=(
                "WhatsApp QR is unavailable because Evolution API is not reachable. "
                f"Check EVOLUTION_API_URL ({settings.EVOLUTION_API_URL}) and that Evolution is running."
            ),
        )


@router.get("/stats", response_model=WhatsAppStats)
async def get_whatsapp_stats(current_user: CurrentUser):
    """Return lightweight stats used by the frontend WhatsApp settings page."""
    db = get_database()

    # Best-effort: count contacts that have a whatsapp_id set.
    total_contacts_synced = await db.contacts.count_documents(
        {"user_id": current_user.id, "whatsapp_id": {"$ne": None}}
    )

    # We don't currently track daily message counters; keep zeros until implemented.
    instance = await get_user_instance(current_user.id)
    last_sync_at = None
    if instance:
        last_sync_at = instance.get("updated_at")

    return WhatsAppStats(
        messages_sent_today=0,
        messages_received_today=0,
        total_contacts_synced=total_contacts_synced,
        last_sync_at=last_sync_at,
    )


@router.post("/disconnect")
async def disconnect_whatsapp(current_user: CurrentUser):
    """Disconnect WhatsApp instance."""
    instance = await get_user_instance(current_user.id)

    if not instance:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="WhatsApp not configured",
        )

    instance_name = instance["instance_name"]
    client = EvolutionAPIClient(instance_name)

    try:
        await client.logout()

        # Update database
        db = get_database()
        await db.whatsapp_instances.update_one(
            {"user_id": current_user.id},
            {"$set": {"connection_state": "disconnected", "updated_at": datetime.now(timezone.utc)}},
        )

        return {"message": "Disconnected successfully"}
    except Exception as e:
        logger.error(f"Failed to disconnect: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to disconnect",
        )


@router.post("/send")
async def send_whatsapp_message(
    current_user: CurrentUser,
    request: SendMessageRequest,
):
    """Send a WhatsApp message directly."""
    instance = await get_user_instance(current_user.id)

    if not instance:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="WhatsApp not connected",
        )

    instance_name = instance["instance_name"]
    client = EvolutionAPIClient(instance_name)

    try:
        result = await client.send_text_message(request.phone, request.message)
        return {"message": "Message sent", "result": result}
    except Exception as e:
        logger.error(f"Failed to send message: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to send message",
        )


@router.post("/webhook")
async def whatsapp_webhook(
    request: Request,
    background_tasks: BackgroundTasks,
):
    """Webhook endpoint for Evolution API events."""
    try:
        body = await request.json()

        event_type = body.get("event") or body.get("eventType") or body.get("type")
        instance_name = body.get("instance") or body.get("instanceName") or body.get("instance_name")
        data = body

        if event_type and instance_name:
            # Process webhook in background
            background_tasks.add_task(process_webhook, event_type, data, instance_name)

        return {"status": "ok"}

    except Exception as e:
        logger.error(f"Webhook error: {e}")
        return {"status": "error", "message": str(e)}


@router.post("/import-contacts")
async def import_contacts_from_whatsapp(
    current_user: CurrentUser,
    background_tasks: BackgroundTasks,
):
    """Import contacts from WhatsApp."""
    instance = await get_user_instance(current_user.id)

    if not instance:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="WhatsApp not connected",
        )

    instance_name = instance["instance_name"]
    try:
        from app.services.whatsapp_sync_service import sync_contacts_from_whatsapp
        result = await sync_contacts_from_whatsapp(user_id=current_user.id, instance_name=instance_name, min_interval_minutes=0)
        return {"message": "Import completed", **result}

    except Exception as e:
        logger.error(f"Failed to import contacts: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to import contacts",
        )


@router.post("/import-history")
async def import_history_from_whatsapp_endpoint(
    current_user: CurrentUser,
    request: ImportHistoryRequest,
):
    """Import historic WhatsApp messages (past conversations) via Evolution DB."""
    instance = await get_user_instance(current_user.id)

    if not instance:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="WhatsApp not connected",
        )

    instance_name = instance["instance_name"]

    try:
        result = await import_history_from_whatsapp(
            user_id=current_user.id,
            instance_name=instance_name,
            days=request.days,
            max_chats=request.max_chats,
            max_messages_per_chat=request.max_messages_per_chat,
        )
        return {"message": "History import completed", **result}
    except Exception as e:
        logger.error(f"Failed to import history: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to import history",
        )


@router.post("/sync-now")
async def sync_now(
    current_user: CurrentUser,
    request: SyncNowRequest,
    background_tasks: BackgroundTasks,
):
    """Kick off a full WhatsApp sync (contacts + historic messages) in the background."""
    instance = await get_user_instance(current_user.id)
    if not instance:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="WhatsApp not connected",
        )

    instance_name = instance["instance_name"]

    # Run sequentially (contacts first, then history import).
    background_tasks.add_task(
        sync_contacts_from_whatsapp,
        user_id=current_user.id,
        instance_name=instance_name,
        min_interval_minutes=0,
    )
    background_tasks.add_task(
        import_history_from_whatsapp,
        user_id=current_user.id,
        instance_name=instance_name,
        days=request.days,
        max_chats=request.max_chats,
        max_messages_per_chat=request.max_messages_per_chat,
        min_interval_hours=0,
    )

    return {"status": "scheduled"}
