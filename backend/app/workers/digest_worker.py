"""Daily digest worker."""

from datetime import datetime, timezone, timedelta
from typing import Any, Dict, List

from loguru import logger

from app.db.mongodb import get_database
from app.db.repositories.task_repo import task_repo
from app.db.repositories.event_repo import event_repo
from app.api.v1.websocket import broadcast_notification
from app.workers.warmth_worker import detect_cold_contacts


async def generate_daily_digest(user_id: str) -> Dict[str, Any]:
    """Generate a daily digest payload for a user."""
    now = datetime.now(timezone.utc)
    overdue_tasks = await task_repo.find_overdue(user_id, limit=20)
    upcoming_events = await event_repo.find_upcoming(user_id, days=7, limit=20)
    cold_contacts = await detect_cold_contacts(user_id, limit=10)

    return {
        "generated_at": now,
        "overdue_tasks": [{"id": t["_id"], "title": t.get("title"), "deadline": t.get("deadline")} for t in overdue_tasks],
        "upcoming_events": [{"id": e["_id"], "title": e.get("title"), "start_date": e.get("start_date")} for e in upcoming_events],
        "cold_contacts": [{"id": c["_id"], "name": c.get("name")} for c in cold_contacts],
    }


async def save_digest(user_id: str, digest: Dict[str, Any]) -> dict:
    """Save digest to DB."""
    db = get_database()
    now = datetime.now(timezone.utc)
    doc = {
        "user_id": user_id,
        "payload": digest,
        "created_at": now,
    }
    await db.digests.insert_one(doc)
    return doc


async def send_notification(user_id: str, digest_doc: dict):
    """Send digest notification via WebSocket."""
    try:
        await broadcast_notification(
            user_id,
            {
                "type": "daily_digest",
                "created_at": digest_doc.get("created_at"),
            },
        )
    except Exception as e:
        logger.warning(f"Digest notification failed: {e}")


async def run_daily_digest(user_id: str):
    """Generate, save, and notify."""
    digest = await generate_daily_digest(user_id)
    doc = await save_digest(user_id, digest)
    await send_notification(user_id, doc)

    # Cleanup old digests (best-effort)
    db = get_database()
    try:
        await db.digests.delete_many({"user_id": user_id, "created_at": {"$lt": datetime.now(timezone.utc) - timedelta(days=30)}})
    except Exception:
        pass

