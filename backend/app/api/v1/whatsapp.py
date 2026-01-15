"""WhatsApp integration routes."""
from typing import Optional, Dict, Any
from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException, status, Request, BackgroundTasks
from pydantic import BaseModel
from loguru import logger
import httpx

from app.api.deps import CurrentUser
from app.db.mongodb import get_database
from app.integrations.whatsapp.client import EvolutionAPIClient
from app.integrations.whatsapp.webhook import process_webhook
from app.core.config import settings

router = APIRouter()


class WhatsAppStatus(BaseModel):
    """WhatsApp connection status response."""
    connected: bool
    state: str
    instance_name: Optional[str] = None
    phone_number: Optional[str] = None


class SendMessageRequest(BaseModel):
    """Request to send a WhatsApp message."""
    phone: str
    message: str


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

        qr_code = result.get("qrcode") if isinstance(result, dict) else None
        if not isinstance(qr_code, dict):
            qr_code = {}

        return {
            "qr_code": qr_code.get("base64"),
            "pairingCode": result.get("pairingCode") if isinstance(result, dict) else None,
            "instance_name": instance_name,
            "count": result.get("count") if isinstance(result, dict) else None,
        }
    except Exception as e:
        logger.warning(f"Failed to get QR code: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to generate QR code",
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

        event_type = body.get("event")
        instance_name = body.get("instance")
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
    client = EvolutionAPIClient(instance_name)

    try:
        contacts_data = await client.get_contacts()
        contacts = contacts_data.get("contacts", [])

        imported_count = 0
        skipped_count = 0

        from app.models.contact import ContactCreate, Closeness, FamilyStatus
        from app.services import contact_service
        from app.db.repositories.contact_repo import contact_repo

        for wa_contact in contacts:
            phone = wa_contact.get("id", "").split("@")[0]
            if not phone:
                continue

            if not phone.startswith("+"):
                phone = f"+{phone}"

            name = wa_contact.get("name") or wa_contact.get("pushName") or phone

            # Check if contact already exists
            existing = await contact_repo.find_by_phone(phone, current_user.id)
            if existing:
                skipped_count += 1
                continue

            # Create contact
            contact_data = ContactCreate(
                name=name,
                phone=phone,
                closeness=Closeness.DISTANT,
                family_status=FamilyStatus.UNKNOWN,
            )

            try:
                await contact_service.create_contact(current_user.id, contact_data)
                imported_count += 1
            except Exception as e:
                logger.error(f"Failed to import contact {phone}: {e}")
                skipped_count += 1

        return {
            "message": "Import completed",
            "imported": imported_count,
            "skipped": skipped_count,
        }

    except Exception as e:
        logger.error(f"Failed to import contacts: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to import contacts",
        )
