"""Webhook handlers for Evolution API events."""
from typing import Dict, Any, Optional
from datetime import datetime, timezone
from loguru import logger

from app.models.message import MessageType
from app.services import message_service, contact_service
from app.db.repositories.contact_repo import contact_repo
from app.db.mongodb import get_database


async def get_user_by_instance(instance_name: str) -> Optional[dict]:
    """Get user by WhatsApp instance name."""
    db = get_database()
    instance = await db.whatsapp_instances.find_one({"instance_name": instance_name})
    if instance:
        return await db.users.find_one({"_id": instance["user_id"]})
    return None


async def process_message_upsert(data: Dict[str, Any], instance_name: str):
    """Process incoming or outgoing message from WhatsApp."""
    try:
        message_data = data.get("data", {})
        key = message_data.get("key", {})
        message_info = message_data.get("message", {})

        # Get message details
        remote_jid = key.get("remoteJid", "")
        is_from_me = key.get("fromMe", False)
        message_id = key.get("id")

        # Extract phone number from JID (format: 1234567890@s.whatsapp.net)
        phone = remote_jid.split("@")[0]
        if not phone.startswith("+"):
            phone = f"+{phone}"

        # Get user for this instance
        user = await get_user_by_instance(instance_name)
        if not user:
            logger.warning(f"No user found for instance {instance_name}")
            return

        user_id = user["_id"]

        # Find contact by phone
        contact = await contact_repo.find_by_phone(phone, user_id)
        if not contact:
            logger.info(f"No contact found for phone {phone}, skipping message")
            return

        contact_id = contact["_id"]

        # Determine message type and content
        message_type = MessageType.TEXT
        content = ""
        media = None

        if "conversation" in message_info:
            content = message_info["conversation"]
        elif "extendedTextMessage" in message_info:
            content = message_info["extendedTextMessage"].get("text", "")
        elif "imageMessage" in message_info:
            message_type = MessageType.IMAGE
            img = message_info["imageMessage"]
            content = img.get("caption", "[Image]")
            media = {
                "url": img.get("url"),
                "mime_type": img.get("mimetype"),
            }
        elif "audioMessage" in message_info:
            message_type = MessageType.AUDIO
            audio = message_info["audioMessage"]
            content = "[Voice message]"
            media = {
                "url": audio.get("url"),
                "mime_type": audio.get("mimetype"),
                "duration": audio.get("seconds"),
            }
        elif "videoMessage" in message_info:
            message_type = MessageType.VIDEO
            video = message_info["videoMessage"]
            content = video.get("caption", "[Video]")
            media = {
                "url": video.get("url"),
                "mime_type": video.get("mimetype"),
                "duration": video.get("seconds"),
            }
        elif "documentMessage" in message_info:
            message_type = MessageType.DOCUMENT
            doc = message_info["documentMessage"]
            content = doc.get("fileName", "[Document]")
            media = {
                "url": doc.get("url"),
                "mime_type": doc.get("mimetype"),
                "filename": doc.get("fileName"),
            }
        elif "stickerMessage" in message_info:
            message_type = MessageType.STICKER
            content = "[Sticker]"
        else:
            logger.debug(f"Unknown message type: {message_info.keys()}")
            return

        # Only process incoming messages (not from me)
        if not is_from_me:
            # Create the message
            message = await message_service.create_incoming_message(
                user_id=user_id,
                contact_id=contact_id,
                content=content,
                message_type=message_type,
                media=media,
                whatsapp_message_id=message_id,
            )

            if message:
                logger.info(f"Created incoming message {message.id} from {phone}")

                # Broadcast via WebSocket
                from app.api.v1.websocket import broadcast_new_message
                await broadcast_new_message(user_id, message.model_dump())

                # Update contact warmth (record interaction)
                await contact_service.record_contact_interaction(contact_id, user_id)

    except Exception as e:
        logger.error(f"Error processing message upsert: {e}")


async def process_connection_update(data: Dict[str, Any], instance_name: str):
    """Process connection status update."""
    try:
        state = data.get("data", {}).get("state")
        logger.info(f"Instance {instance_name} connection state: {state}")

        # Get user for this instance
        user = await get_user_by_instance(instance_name)
        if not user:
            return

        # Update instance status in database
        db = get_database()
        await db.whatsapp_instances.update_one(
            {"instance_name": instance_name},
            {
                "$set": {
                    "connection_state": state,
                    "updated_at": datetime.now(timezone.utc),
                }
            },
        )

        # Broadcast connection status via WebSocket
        from app.api.v1.websocket import broadcast_notification
        await broadcast_notification(
            user["_id"],
            {
                "type": "whatsapp_connection",
                "state": state,
            },
        )

    except Exception as e:
        logger.error(f"Error processing connection update: {e}")


async def process_message_ack(data: Dict[str, Any], instance_name: str):
    """Process message acknowledgment (delivered, read, etc.)."""
    try:
        ack_data = data.get("data", {})
        message_id = ack_data.get("id", {}).get("id")
        ack_status = ack_data.get("ack")

        if not message_id:
            return

        # Map ack status to our status
        status_map = {
            1: "sent",
            2: "delivered",
            3: "read",
        }
        status = status_map.get(ack_status)

        if status and message_id:
            from app.models.message import MessageStatus
            await message_service.update_message_status(
                message_id,
                MessageStatus(status),
            )

    except Exception as e:
        logger.error(f"Error processing message ack: {e}")


async def process_webhook(event_type: str, data: Dict[str, Any], instance_name: str):
    """Main webhook processor."""
    logger.debug(f"Webhook event: {event_type} for instance {instance_name}")

    handlers = {
        "messages.upsert": process_message_upsert,
        "connection.update": process_connection_update,
        "messages.update": process_message_ack,
    }

    handler = handlers.get(event_type)
    if handler:
        await handler(data, instance_name)
    else:
        logger.debug(f"Unhandled webhook event: {event_type}")
