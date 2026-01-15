"""Reminder worker for upcoming events."""

from datetime import datetime, timezone, timedelta
from typing import Optional

from loguru import logger

from app.db.mongodb import get_database
from app.db.repositories.contact_repo import contact_repo
from app.integrations.whatsapp.client import EvolutionAPIClient
from app.services.whatsapp_instance_service import get_or_create_instance_name


async def check_upcoming_events(user_id: str, lookahead_days: int = 14, limit: int = 200) -> list[dict]:
    """Fetch upcoming events with reminders for a user."""
    db = get_database()
    now = datetime.now(timezone.utc)
    end = now + timedelta(days=lookahead_days)
    cursor = (
        db.events.find(
            {
                "user_id": user_id,
                "is_completed": False,
                "start_date": {"$gte": now, "$lte": end},
                "reminders": {"$ne": []},
            }
        )
        .sort("start_date", 1)
        .limit(limit)
    )
    return await cursor.to_list(length=limit)


async def _was_reminded(event_id: str, reminder_key: str) -> bool:
    db = get_database()
    doc = await db.event_reminders.find_one({"event_id": event_id, "reminder_key": reminder_key})
    return bool(doc)


async def _mark_reminded(event_id: str, reminder_key: str):
    db = get_database()
    now = datetime.now(timezone.utc)
    await db.event_reminders.insert_one(
        {
            "event_id": event_id,
            "reminder_key": reminder_key,
            "created_at": now,
        }
    )


async def send_reminders(user_id: str):
    """Send due reminders for a user's events (best-effort)."""
    db = get_database()
    now = datetime.now(timezone.utc)
    events = await check_upcoming_events(user_id=user_id)
    if not events:
        return

    instance_name = await get_or_create_instance_name(user_id)
    client = EvolutionAPIClient(instance_name)

    for event in events:
        event_id = event["_id"]
        start_date = event.get("start_date")
        if not start_date:
            continue

        reminders = event.get("reminders", [])
        for idx, reminder in enumerate(reminders):
            if not reminder or not reminder.get("enabled", True):
                continue

            reminder_time = start_date
            reminder_time -= timedelta(days=int(reminder.get("days_before", 0)))
            reminder_time -= timedelta(hours=int(reminder.get("hours_before", 0)))
            reminder_time -= timedelta(minutes=int(reminder.get("minutes_before", 0)))

            if reminder_time > now:
                continue

            reminder_key = f"{event_id}:{idx}:{reminder_time.isoformat()}"
            if await _was_reminded(event_id, reminder_key):
                continue

            title = event.get("title", "Event")
            message = f"⏰ Reminder: {title}\nStart: {start_date.isoformat()}"

            # Send to event contacts (if any), otherwise notify user via self-number is unknown -> skip.
            sent_any = False
            for contact_id in event.get("contact_ids", []):
                contact = await contact_repo.find_by_id(contact_id, user_id)
                if not contact:
                    continue
                phone = contact.get("phone")
                if not phone:
                    continue
                try:
                    await client.send_text_message(phone, message)
                    sent_any = True
                except Exception as e:
                    logger.warning(f"Failed to send event reminder: {e}")

            if sent_any:
                await _mark_reminded(event_id, reminder_key)

    # Cleanup old reminder entries (best-effort)
    try:
        await db.event_reminders.delete_many({"created_at": {"$lt": now - timedelta(days=60)}})
    except Exception:
        pass

