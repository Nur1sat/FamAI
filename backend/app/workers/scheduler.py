"""APScheduler setup and job registration."""

import asyncio
from datetime import datetime, timezone

from apscheduler.schedulers.asyncio import AsyncIOScheduler
from loguru import logger

from app.db.mongodb import get_database
from app.workers.reminder_worker import send_reminders
from app.workers.warmth_worker import calculate_warmth_scores, send_warmth_alerts
from app.workers.digest_worker import run_daily_digest


_scheduler: AsyncIOScheduler | None = None


async def _list_users(limit: int = 10000) -> list[str]:
    db = get_database()
    cursor = db.users.find({}, {"_id": 1}).limit(limit)
    docs = await cursor.to_list(length=limit)
    return [d["_id"] for d in docs]


def start_scheduler():
    """Start scheduler and register jobs."""
    global _scheduler
    if _scheduler:
        return

    scheduler = AsyncIOScheduler(timezone=timezone.utc)

    async def reminders_job():
        for user_id in await _list_users():
            await send_reminders(user_id)

    async def warmth_job():
        for user_id in await _list_users():
            await calculate_warmth_scores(user_id)
            await send_warmth_alerts(user_id)

    async def digest_job():
        for user_id in await _list_users():
            await run_daily_digest(user_id)

    def _wrap(coro_fn):
        def _runner():
            asyncio.create_task(coro_fn())
        return _runner

    scheduler.add_job(_wrap(reminders_job), "interval", minutes=5, id="reminders")
    scheduler.add_job(_wrap(warmth_job), "cron", hour=9, minute=0, id="warmth_daily")
    scheduler.add_job(_wrap(digest_job), "cron", hour=9, minute=5, id="daily_digest")

    scheduler.start()
    _scheduler = scheduler
    logger.info("Scheduler started")


def shutdown_scheduler():
    """Shutdown scheduler."""
    global _scheduler
    if not _scheduler:
        return
    _scheduler.shutdown(wait=False)
    _scheduler = None
    logger.info("Scheduler stopped")

