"""Warmth worker for contacts."""

from datetime import datetime, timezone

from loguru import logger

from app.db.mongodb import get_database
from app.db.repositories.contact_repo import contact_repo
from app.api.v1.websocket import broadcast_notification


async def calculate_warmth_scores(user_id: str, limit: int = 2000):
    """Recalculate warmth status for all contacts of a user."""
    db = get_database()
    cursor = db.contacts.find({"user_id": user_id}).limit(limit)
    contacts = await cursor.to_list(length=limit)

    now = datetime.now(timezone.utc)
    for contact in contacts:
        warmth = contact.get("warmth", {}) or {}
        last_contact = warmth.get("last_contact_date")
        frequency = warmth.get("contact_frequency_days", 30) or 30

        if last_contact:
            days_since = (now - last_contact).days
            warmth["days_since_contact"] = days_since
            if days_since <= frequency:
                warmth["status"] = "hot"
            elif days_since <= frequency * 2:
                warmth["status"] = "warm"
            elif days_since <= frequency * 4:
                warmth["status"] = "cold"
            else:
                warmth["status"] = "frozen"
        else:
            warmth["status"] = warmth.get("status", "warm")
            warmth["days_since_contact"] = None

        try:
            await contact_repo.update_warmth(contact["_id"], user_id, warmth)
        except Exception as e:
            logger.warning(f"Warmth update failed for contact {contact.get('_id')}: {e}")


async def detect_cold_contacts(user_id: str, limit: int = 50) -> list[dict]:
    """Return cold/frozen contacts."""
    db = get_database()
    cursor = (
        db.contacts.find(
            {
                "user_id": user_id,
                "warmth.status": {"$in": ["cold", "frozen"]},
                "is_paused": False,
            }
        )
        .sort("warmth.days_since_contact", -1)
        .limit(limit)
    )
    return await cursor.to_list(length=limit)


async def send_warmth_alerts(user_id: str, limit: int = 10):
    """Send a WebSocket alert if there are cold contacts."""
    cold = await detect_cold_contacts(user_id, limit=limit)
    if not cold:
        return

    await broadcast_notification(
        user_id,
        {
            "type": "warmth_alert",
            "count": len(cold),
            "contacts": [{"id": c["_id"], "name": c.get("name"), "status": c.get("warmth", {}).get("status")} for c in cold],
        },
    )

