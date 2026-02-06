"""WhatsApp historic import (Evolution API database -> FamAI MongoDB)."""

from __future__ import annotations

from datetime import datetime, timezone, timedelta
from typing import Any, Optional

from loguru import logger

from app.db.mongodb import get_database
from app.db.repositories.contact_repo import contact_repo
from app.db.repositories.message_repo import message_repo
from app.integrations.whatsapp.client import EvolutionAPIClient
from app.models.message import MessageType
from app.models.contact import ContactCreate, Closeness, FamilyStatus
from app.services import chat_service, contact_service
from app.services.whatsapp_sync_service import normalize_phone_from_jid, sync_contacts_from_whatsapp


def _parse_evolution_message(message_type: str | None, payload: Any) -> tuple[str, MessageType, Optional[dict]]:
    """Best-effort mapping from Evolution message record to our message model."""
    if not isinstance(payload, dict):
        return ("[Unsupported message]", MessageType.TEXT, None)

    # Common text shapes
    if "conversation" in payload:
        txt = payload.get("conversation")
        if isinstance(txt, str) and txt.strip():
            return (txt, MessageType.TEXT, None)

    ext = payload.get("extendedTextMessage")
    if isinstance(ext, dict):
        txt = ext.get("text")
        if isinstance(txt, str) and txt.strip():
            return (txt, MessageType.TEXT, None)

    # Media (Evolution historic records usually don't include downloadable URL in the DB).
    if message_type == "imageMessage" or "imageMessage" in payload:
        cap = None
        img = payload.get("imageMessage")
        if isinstance(img, dict):
            cap = img.get("caption")
        return (cap if isinstance(cap, str) and cap.strip() else "[Image]", MessageType.IMAGE, None)

    if message_type == "videoMessage" or "videoMessage" in payload:
        cap = None
        vid = payload.get("videoMessage")
        if isinstance(vid, dict):
            cap = vid.get("caption")
        return (cap if isinstance(cap, str) and cap.strip() else "[Video]", MessageType.VIDEO, None)

    if message_type == "documentMessage" or "documentMessage" in payload:
        doc = payload.get("documentMessage")
        if isinstance(doc, dict):
            name = doc.get("fileName")
            if isinstance(name, str) and name.strip():
                return (name, MessageType.DOCUMENT, None)
        return ("[Document]", MessageType.DOCUMENT, None)

    if message_type == "audioMessage" or "audioMessage" in payload:
        return ("[Voice message]", MessageType.AUDIO, None)

    if message_type == "stickerMessage" or "stickerMessage" in payload:
        return ("[Sticker]", MessageType.STICKER, None)

    # Fallback
    return ("[Unsupported message]", MessageType.TEXT, None)


async def import_history_from_whatsapp(
    *,
    user_id: str,
    instance_name: str,
    days: Optional[int] = None,
    max_chats: int = 200,
    max_messages_per_chat: int = 2000,
    min_interval_hours: int = 24,
) -> dict:
    """Import historic 1:1 chats/messages from Evolution into FamAI."""
    db = get_database()
    now = datetime.now(timezone.utc)
    user = await db.users.find_one({"_id": user_id})
    user_name = user.get("name") if isinstance(user, dict) else None

    # Throttle: avoid re-importing huge history too often.
    instance_doc = await db.whatsapp_instances.find_one({"instance_name": instance_name})
    last_import_at = instance_doc.get("last_history_import_at") if isinstance(instance_doc, dict) else None
    if isinstance(last_import_at, datetime) and min_interval_hours > 0:
        if last_import_at.tzinfo is None:
            last_import_at = last_import_at.replace(tzinfo=timezone.utc)
        if now - last_import_at < timedelta(hours=min_interval_hours):
            return {"status": "skipped", "reason": "recent_history_import"}

    await db.whatsapp_instances.update_one(
        {"instance_name": instance_name},
        {"$set": {"last_history_import_status": "running", "last_history_import_started_at": now}},
    )

    # First, refresh contacts so names are as close as possible to WhatsApp roster.
    await sync_contacts_from_whatsapp(user_id=user_id, instance_name=instance_name, min_interval_minutes=0)

    client = EvolutionAPIClient(instance_name)
    chats_raw = await client.find_chats({})
    if not isinstance(chats_raw, list):
        raise RuntimeError("Unexpected Evolution response for findChats")

    since_dt: Optional[datetime] = None
    if isinstance(days, int) and days > 0:
        since_dt = now - timedelta(days=days)

    imported_messages = 0
    skipped_messages = 0
    touched_chats = 0

    chats_iter = chats_raw if max_chats <= 0 else chats_raw[:max_chats]
    for chat in chats_iter:
        if not isinstance(chat, dict):
            continue

        remote_jid = chat.get("remoteJid")
        if not isinstance(remote_jid, str) or not remote_jid.endswith("@s.whatsapp.net"):
            continue

        phone = normalize_phone_from_jid(remote_jid)
        if not phone:
            continue

        # Ensure we have a contact record.
        contact = await contact_repo.find_by_phone(phone, user_id)
        if not contact:
            push_name = chat.get("pushName")
            push_name = push_name.strip() if isinstance(push_name, str) else None
            # Evolution can set chat pushName from the *last message* pushName.
            # For outgoing messages, that often equals our own WhatsApp profile name
            # (e.g. "You"/"Você"), which would incorrectly label every contact as us.
            is_self_name = (
                isinstance(user_name, str)
                and push_name is not None
                and push_name.casefold() == user_name.strip().casefold()
            ) or (push_name in {"You", "Você", "Me", "Я"})

            name = push_name if push_name and not is_self_name else phone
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
        else:
            contact_id = contact["_id"]
            if not contact.get("whatsapp_id"):
                await contact_repo.update_whatsapp_id(contact_id, user_id, remote_jid)

        chat_doc = await chat_service.get_or_create_chat(user_id, contact_id)
        if not chat_doc:
            continue

        # Fetch messages in pages (newest-first in Evolution DB).
        offset = 100
        page = 1
        remaining: Optional[int]
        if max_messages_per_chat <= 0:
            remaining = None  # unlimited
        else:
            remaining = max_messages_per_chat

        last_seen_ts: Optional[datetime] = None
        last_seen_content: Optional[str] = None
        last_seen_type: Optional[MessageType] = None
        last_seen_from_me: Optional[bool] = None

        while remaining is None or remaining > 0:
            where: dict[str, Any] = {"key": {"remoteJid": remote_jid}}
            if since_dt is not None:
                # Evolution expects ISO strings, converts via new Date().
                where["messageTimestamp"] = {"gte": since_dt.isoformat(), "lte": datetime.now(timezone.utc).isoformat()}

            payload = {"where": where, "offset": offset, "page": page}
            resp = await client.find_messages(payload)

            records: list[dict] = []
            try:
                messages = resp.get("messages") if isinstance(resp, dict) else None
                records = messages.get("records") if isinstance(messages, dict) else []
            except Exception:
                records = []

            if not isinstance(records, list) or not records:
                break

            for rec in records:
                if remaining is not None and remaining <= 0:
                    break
                if not isinstance(rec, dict):
                    continue

                key = rec.get("key") if isinstance(rec.get("key"), dict) else {}
                wa_id = key.get("id")
                if not isinstance(wa_id, str) or not wa_id.strip():
                    skipped_messages += 1
                    continue

                # Dedupe by WhatsApp message id.
                if await message_repo.find_by_whatsapp_id(wa_id):
                    skipped_messages += 1
                    continue

                is_from_me = bool(key.get("fromMe", False))
                ts_raw = rec.get("messageTimestamp")
                if isinstance(ts_raw, (int, float)):
                    ts = datetime.fromtimestamp(ts_raw, tz=timezone.utc)
                else:
                    ts = datetime.now(timezone.utc)

                content, msg_type, media = _parse_evolution_message(rec.get("messageType"), rec.get("message"))
                wa_payload = {
                    "key": key,
                    "messageType": rec.get("messageType"),
                    "message": rec.get("message"),
                    "pushName": rec.get("pushName"),
                    "contextInfo": rec.get("contextInfo"),
                    "source": rec.get("source"),
                    "id": rec.get("id"),
                }

                try:
                    await message_repo.create(
                        chat_id=chat_doc.id,
                        contact_id=contact_id,
                        user_id=user_id,
                        content=content,
                        message_type=msg_type,
                        is_from_me=is_from_me,
                        media=media,
                        wa_payload=wa_payload,
                        whatsapp_message_id=wa_id,
                        timestamp=ts,
                    )
                    imported_messages += 1
                    if remaining is not None:
                        remaining -= 1

                    if last_seen_ts is None or ts > last_seen_ts:
                        last_seen_ts = ts
                        last_seen_content = content
                        last_seen_type = msg_type
                        last_seen_from_me = is_from_me
                except Exception as e:
                    logger.warning(f"Failed to import WA message {wa_id}: {e}")
                    skipped_messages += 1

            page += 1

        # Normalize unread_count to 0 after bulk import.
        if last_seen_ts and last_seen_content is not None and last_seen_type is not None and last_seen_from_me is not None:
            await db.chats.update_one(
                {"_id": chat_doc.id, "user_id": user_id},
                {
                    "$set": {
                        "last_message": (last_seen_content or "")[:100],
                        "last_message_at": last_seen_ts,
                        "last_message_type": last_seen_type.value,
                        "last_message_is_from_me": last_seen_from_me,
                        "unread_count": 0,
                        "updated_at": datetime.now(timezone.utc),
                    }
                },
            )
            touched_chats += 1

    # Re-run contacts sync after import to fix any contacts that were created during history import
    # with placeholder names (e.g. when Evolution chat pushName matched our own profile name).
    try:
        await sync_contacts_from_whatsapp(user_id=user_id, instance_name=instance_name, min_interval_minutes=0)
    except Exception as e:
        logger.warning(f"Post-import contacts sync failed: {e}")

    summary = {
        "status": "ok",
        "imported_messages": imported_messages,
        "skipped_messages": skipped_messages,
        "touched_chats": touched_chats,
        "days": days,
        "max_chats": max_chats,
        "max_messages_per_chat": max_messages_per_chat,
    }

    await db.whatsapp_instances.update_one(
        {"instance_name": instance_name},
        {
            "$set": {
                "last_history_import_status": "completed",
                "last_history_import_at": datetime.now(timezone.utc),
                "last_history_import_summary": summary,
                "updated_at": datetime.now(timezone.utc),
            }
        },
    )

    return summary
