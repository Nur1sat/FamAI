"""Shared helpers for user WhatsApp instances."""

from datetime import datetime, timezone
from typing import Optional

from loguru import logger

from app.db.mongodb import get_database
from app.integrations.whatsapp.client import EvolutionAPIClient


async def get_user_instance_name(user_id: str) -> Optional[str]:
    """Get WhatsApp instance name for a user, if present."""
    db = get_database()
    instance = await db.whatsapp_instances.find_one({"user_id": user_id})
    return instance.get("instance_name") if instance else None


async def get_or_create_instance_name(user_id: str) -> str:
    """Create or return WhatsApp instance name for a user."""
    db = get_database()
    instance = await db.whatsapp_instances.find_one({"user_id": user_id})
    if instance:
        return instance["instance_name"]

    instance_name = f"famai_{user_id[:8]}"
    client = EvolutionAPIClient(instance_name)
    try:
        await client.create_instance()
    except Exception as e:
        logger.warning(f"Failed to create Evolution instance (will continue): {e}")

    now = datetime.now(timezone.utc)
    await db.whatsapp_instances.insert_one(
        {
            "user_id": user_id,
            "instance_name": instance_name,
            "connection_state": "disconnected",
            "created_at": now,
            "updated_at": now,
        }
    )
    return instance_name

