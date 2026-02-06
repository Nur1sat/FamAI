"""Webhook handlers for Evolution API events."""
from typing import Dict, Any, Optional
from datetime import datetime, timezone, timedelta
from loguru import logger

from app.models.message import MessageType
from app.services import message_service, contact_service
from app.db.repositories.message_repo import message_repo
from app.db.repositories.contact_repo import contact_repo
from app.db.mongodb import get_database
from app.services.whatsapp_sync_service import sync_contacts_from_whatsapp, normalize_phone_from_jid
from app.services.whatsapp_history_service import import_history_from_whatsapp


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

        # Only handle 1:1 chats (skip groups/broadcasts).
        if not isinstance(remote_jid, str) or not remote_jid.endswith("@s.whatsapp.net"):
            return

        phone = normalize_phone_from_jid(remote_jid)
        if not phone:
            return

        # Get user for this instance
        user = await get_user_by_instance(instance_name)
        if not user:
            logger.warning(f"No user found for instance {instance_name}")
            return

        user_id = user["_id"]

        # Dedupe by WhatsApp message id (DB has unique index).
        if isinstance(message_id, str) and message_id.strip():
            if await message_repo.find_by_whatsapp_id(message_id):
                return

        push_name = message_data.get("pushName") or message_data.get("senderPushName")
        push_name = push_name.strip() if isinstance(push_name, str) else None
        wa_payload = {
            "key": key,
            "message": message_info,
            "pushName": push_name,
            "messageTimestamp": message_data.get("messageTimestamp"),
            "messageType": message_data.get("messageType") or (next(iter(message_info.keys())) if isinstance(message_info, dict) and message_info else None),
        }

        # Find contact by phone
        contact = await contact_repo.find_by_phone(phone, user_id)
        if not contact:
            # Important: for outgoing messages Evolution/WA often includes *our* profile name in pushName.
            # Only trust pushName for incoming messages (fromMe == False).
            name = push_name if (not is_from_me and push_name) else phone
            try:
                from app.models.contact import ContactCreate, Closeness, FamilyStatus
                created = await contact_service.create_contact(
                    user_id,
                    ContactCreate(
                        name=name,
                        phone=phone,
                        closeness=Closeness.REGULAR,
                        family_status=FamilyStatus.UNKNOWN,
                    ),
                )
                await contact_repo.update_whatsapp_id(created.id, user_id, remote_jid)
                contact_id = created.id
            except Exception as e:
                logger.error(f"Failed to auto-create contact for {phone}: {e}")
                return
        else:
            contact_id = contact["_id"]

            # If we have an incoming message and the contact name is missing/placeholder,
            # or incorrectly set to our own user name, prefer the sender's push name.
            if (not is_from_me) and push_name:
                existing_name = contact.get("name")
                existing_phone = contact.get("phone")
                user_name = user.get("name")
                user_phone = user.get("phone")

                should_update_name = (
                    (not isinstance(existing_name, str) or not existing_name.strip())
                    or (isinstance(existing_phone, str) and existing_name == existing_phone)
                    or (
                        isinstance(user_name, str)
                        and existing_name == user_name
                        and isinstance(existing_phone, str)
                        and (not isinstance(user_phone, str) or existing_phone != user_phone)
                    )
                )

                if should_update_name:
                    now = datetime.now(timezone.utc)
                    db = get_database()
                    await db.contacts.update_one(
                        {"_id": contact_id, "user_id": user_id},
                        {"$set": {"name": push_name, "updated_at": now}},
                    )
                    await db.chats.update_many(
                        {"user_id": user_id, "contact_id": contact_id},
                        {"$set": {"contact_name": push_name, "updated_at": now}},
                    )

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

        # Create the message (incoming or outgoing).
        if not (isinstance(message_id, str) and message_id.strip()):
            return

        if is_from_me:
            # If we already created a local outgoing message (via the UI) without a WhatsApp id,
            # attach the WhatsApp id instead of creating a duplicate once Evolution emits the webhook.
            try:
                ts_raw = message_data.get("messageTimestamp")
                ts = None
                if isinstance(ts_raw, (int, float)):
                    ts = datetime.fromtimestamp(ts_raw, tz=timezone.utc)
                else:
                    ts = datetime.now(timezone.utc)

                db = get_database()
                existing = await db.messages.find_one(
                    {
                        "user_id": user_id,
                        "contact_id": contact_id,
                        "is_from_me": True,
                        "content": content,
                        "whatsapp_message_id": {"$exists": False},
                        "timestamp": {"$gte": ts - timedelta(seconds=120), "$lte": ts + timedelta(seconds=120)},
                    }
                )
                if existing:
                    await db.messages.update_one(
                        {"_id": existing["_id"]},
                        {"$set": {"whatsapp_message_id": message_id, "status": "sent"}},
                    )
                    return
            except Exception:
                # Fall back to normal path if anything is off.
                pass

            from app.services import chat_service
            chat = await chat_service.get_or_create_chat(user_id, contact_id)
            if not chat:
                return
            message = await message_service.create_message(
                user_id=user_id,
                chat_id=chat.id,
                content=content,
                message_type=message_type,
                media=media,
                wa_payload=wa_payload,
                whatsapp_message_id=message_id,
                is_from_me=True,
            )
        else:
            message = await message_service.create_incoming_message(
                user_id=user_id,
                contact_id=contact_id,
                content=content,
                message_type=message_type,
                media=media,
                wa_payload=wa_payload,
                whatsapp_message_id=message_id,
            )

        if message:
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
        update: Dict[str, Any] = {
            "connection_state": state,
            "updated_at": datetime.now(timezone.utc),
        }
        # Clear last error once we're connected again.
        if state == "open":
            update["last_error_message"] = None
            update["last_error_at"] = None
        await db.whatsapp_instances.update_one(
            {"instance_name": instance_name},
            {
                "$set": {
                    **update,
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

        # Auto-import contacts once WhatsApp is connected (best-effort, throttled).
        if state == "open":
            try:
                import asyncio
                asyncio.create_task(
                    sync_contacts_from_whatsapp(
                        user_id=user["_id"],
                        instance_name=instance_name,
                    )
                )
            except Exception as e:
                logger.warning(f"Failed to schedule contact sync for {instance_name}: {e}")

            # Auto-import history once per day (best-effort, can be re-triggered via API).
            try:
                import asyncio
                asyncio.create_task(
                    import_history_from_whatsapp(
                        user_id=user["_id"],
                        instance_name=instance_name,
                        days=None,
                        max_chats=0,
                        max_messages_per_chat=0,
                        min_interval_hours=24,
                    )
                )
            except Exception as e:
                logger.warning(f"Failed to schedule history import for {instance_name}: {e}")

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


async def process_qrcode_update(data: Dict[str, Any], instance_name: str):
    """Persist latest QR code payload for an instance so the UI can fetch it."""
    try:
        payload = data.get("data", data)

        # Try multiple common shapes.
        qr_code = None
        if isinstance(payload, dict):
            qr_code = (
                payload.get("base64")
                or payload.get("qr_code")
                or payload.get("qrCode")
                or payload.get("code")
                or payload.get("qrcode")
            )
            if isinstance(qr_code, dict):
                qr_code = qr_code.get("base64") or qr_code.get("code") or qr_code.get("qr")

        if not isinstance(qr_code, str) or not qr_code.strip():
            logger.info(f"QR update received for {instance_name}, but no qr_code field found")
            return

        # Update instance record
        db = get_database()
        await db.whatsapp_instances.update_one(
            {"instance_name": instance_name},
            {
                "$set": {
                    "last_qr_code": qr_code,
                    "updated_at": datetime.now(timezone.utc),
                    "last_error_message": None,
                    "last_error_at": None,
                }
            },
        )
        logger.info(f"Stored WhatsApp QR code for instance {instance_name}")

    except Exception as e:
        logger.error(f"Error processing qrcode update: {e}")


async def process_error_event(data: Dict[str, Any], instance_name: str):
    """Persist latest Evolution/Baileys error for an instance (debugging / UI)."""
    try:
        payload = data.get("data", data)

        message: Optional[str] = None
        if isinstance(payload, dict):
            # Common shapes across Evolution versions/configs.
            message = (
                payload.get("message")
                or payload.get("error")
                or payload.get("reason")
                or payload.get("details")
            )
            if isinstance(message, dict):
                message = message.get("message") or message.get("error") or message.get("reason")

        if not isinstance(message, str) or not message.strip():
            # Fallback to a compact string form.
            message = str(payload) if payload is not None else "Unknown error"

        db = get_database()
        await db.whatsapp_instances.update_one(
            {"instance_name": instance_name},
            {
                "$set": {
                    "last_error_message": message[:1000],
                    "last_error_at": datetime.now(timezone.utc),
                    "updated_at": datetime.now(timezone.utc),
                }
            },
        )
        logger.warning(f"WhatsApp error for {instance_name}: {message}")
    except Exception as e:
        logger.error(f"Error processing whatsapp error event: {e}")


async def process_webhook(event_type: str, data: Dict[str, Any], instance_name: str):
    """Main webhook processor."""
    logger.debug(f"Webhook event: {event_type} for instance {instance_name}")

    handlers = {
        "messages.upsert": process_message_upsert,
        "connection.update": process_connection_update,
        "messages.update": process_message_ack,
        # QR / pairing events (names vary by Evolution version/config)
        "qrcode.updated": process_qrcode_update,
        "qrcode.update": process_qrcode_update,
        "qrcode": process_qrcode_update,
        "qr.updated": process_qrcode_update,
        "qr.update": process_qrcode_update,
        # Error events (if enabled in Evolution)
        "errors": process_error_event,
        "error": process_error_event,
        "errors.updated": process_error_event,
    }

    handler = handlers.get(event_type)
    if handler:
        await handler(data, instance_name)
    else:
        logger.debug(f"Unhandled webhook event: {event_type}")
