"""WhatsApp sync helpers (Evolution API)."""

from __future__ import annotations

from datetime import datetime, timezone, timedelta
from typing import Any, Optional

from loguru import logger

from app.db.mongodb import get_database
from app.db.repositories.contact_repo import contact_repo
from app.integrations.whatsapp.client import EvolutionAPIClient
from app.models.contact import ContactCreate, Closeness, FamilyStatus
from app.services import contact_service


def normalize_phone_from_jid(jid: str) -> Optional[str]:
    if not isinstance(jid, str) or "@" not in jid:
        return None

    local = jid.split("@", 1)[0]
    if not local:
        return None

    # Some payloads include device suffix like "12345:1@s.whatsapp.net".
    local = local.split(":", 1)[0]
    digits = "".join(ch for ch in local if ch.isdigit())
    if not digits:
        return None

    # Validate against the same pattern used by our User/Contact models:
    # ^\+[1-9]\d{6,14}$
    if len(digits) < 7 or len(digits) > 15:
        return None
    if digits[0] == "0":
        return None
    return f"+{digits}"


def extract_contacts_list(payload: Any) -> list[dict]:
    """Best-effort extractor for Evolution /chat/fetchContacts shapes."""
    if isinstance(payload, dict):
        contacts = payload.get("contacts")
        if isinstance(contacts, list):
            return [c for c in contacts if isinstance(c, dict)]

        data = payload.get("data")
        if isinstance(data, dict):
            contacts = data.get("contacts")
            if isinstance(contacts, list):
                return [c for c in contacts if isinstance(c, dict)]

    if isinstance(payload, list):
        return [c for c in payload if isinstance(c, dict)]

    return []


async def sync_contacts_from_whatsapp(
    *,
    user_id: str,
    instance_name: str,
    min_interval_minutes: int = 15,
) -> dict:
    """Import/update contacts from WhatsApp into our contacts collection.

    This is intentionally conservative:
    - creates missing contacts
    - sets/updates whatsapp_id
    - only updates name if current name is missing or equals phone
    """
    db = get_database()
    now = datetime.now(timezone.utc)

    user = await db.users.find_one({"_id": user_id})
    user_name = user.get("name") if isinstance(user, dict) else None
    user_phone = user.get("phone") if isinstance(user, dict) else None

    instance_doc = await db.whatsapp_instances.find_one({"instance_name": instance_name})
    last_sync_at = instance_doc.get("last_contacts_sync_at") if isinstance(instance_doc, dict) else None
    if isinstance(last_sync_at, datetime):
        # Motor/Mongo can return naive datetimes depending on configuration; assume UTC.
        if last_sync_at.tzinfo is None:
            last_sync_at = last_sync_at.replace(tzinfo=timezone.utc)
        if now - last_sync_at < timedelta(minutes=min_interval_minutes):
            return {"status": "skipped", "reason": "recent_sync", "imported": 0, "updated": 0, "skipped": 0}

    await db.whatsapp_instances.update_one(
        {"instance_name": instance_name},
        {"$set": {"last_contacts_sync_at": now, "last_contacts_sync_status": "running"}},
    )

    client = EvolutionAPIClient(instance_name)
    raw = await client.get_contacts()
    contacts = extract_contacts_list(raw)

    imported = 0
    updated = 0
    skipped = 0

    for wa_contact in contacts:
        # Evolution v2.3.x returns contacts like:
        # { remoteJid: "7777@s.whatsapp.net", pushName: "Name", isSaved: true, ... }
        wa_jid = wa_contact.get("remoteJid") or wa_contact.get("jid") or wa_contact.get("id")
        if not isinstance(wa_jid, str) or not wa_jid.endswith("@s.whatsapp.net"):
            continue

        phone = normalize_phone_from_jid(wa_jid)
        if not phone:
            continue

        name = wa_contact.get("name") or wa_contact.get("pushName") or wa_contact.get("notify") or phone
        if not isinstance(name, str) or not name.strip():
            name = phone

        existing = await contact_repo.find_by_phone(phone, user_id)
        if not existing:
            try:
                created = await contact_service.create_contact(
                    user_id,
                    ContactCreate(
                        name=name,
                        phone=phone,
                        closeness=Closeness.REGULAR,
                        family_status=FamilyStatus.UNKNOWN,
                    ),
                )
                await contact_repo.update_whatsapp_id(created.id, user_id, wa_jid)
                imported += 1
            except Exception as e:
                logger.warning(f"Failed to import WhatsApp contact {phone}: {e}")
                skipped += 1
            continue

        # Existing contact: ensure whatsapp_id is set and optionally improve name.
        try:
            if not existing.get("whatsapp_id"):
                await contact_repo.update_whatsapp_id(existing["_id"], user_id, wa_jid)
                updated += 1

            existing_name = existing.get("name")
            existing_phone = existing.get("phone")
            existing_name_norm = existing_name.strip() if isinstance(existing_name, str) else None
            if (
                (not isinstance(existing_name, str) or not existing_name.strip())
                or (isinstance(existing_phone, str) and existing_name == existing_phone)
                or (
                    isinstance(user_name, str)
                    and existing_name == user_name
                    and isinstance(existing_phone, str)
                    and (not isinstance(user_phone, str) or existing_phone != user_phone)
                )
                or (
                    existing_name_norm in {"You", "Você", "Me", "Я"}
                    and isinstance(existing_phone, str)
                    and (not isinstance(user_phone, str) or existing_phone != user_phone)
                )
            ):
                await db.contacts.update_one(
                    {"_id": existing["_id"], "user_id": user_id},
                    {"$set": {"name": name, "updated_at": now}},
                )
                await db.chats.update_many(
                    {"user_id": user_id, "contact_id": existing["_id"]},
                    {"$set": {"contact_name": name, "updated_at": now}},
                )
                updated += 1
        except Exception as e:
            logger.warning(f"Failed to update WhatsApp contact {phone}: {e}")
            skipped += 1

    await db.whatsapp_instances.update_one(
        {"instance_name": instance_name},
        {
            "$set": {
                "last_contacts_sync_status": "completed",
                "last_contacts_sync_summary": {"imported": imported, "updated": updated, "skipped": skipped},
                "updated_at": now,
            }
        },
    )

    return {"status": "ok", "imported": imported, "updated": updated, "skipped": skipped}
