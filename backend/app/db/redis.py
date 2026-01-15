"""Redis connection management."""
import redis.asyncio as redis
from loguru import logger

from app.core.config import settings


class RedisManager:
    """Redis connection manager."""

    client: redis.Redis | None = None


redis_manager = RedisManager()


async def connect_to_redis() -> None:
    """Create Redis connection."""
    logger.info(f"Connecting to Redis: {settings.REDIS_URL}")
    redis_manager.client = redis.from_url(
        settings.REDIS_URL,
        encoding="utf-8",
        decode_responses=True,
    )
    # Test connection
    await redis_manager.client.ping()
    logger.info("Connected to Redis")


async def close_redis_connection() -> None:
    """Close Redis connection."""
    if redis_manager.client:
        await redis_manager.client.close()
        logger.info("Closed Redis connection")


def get_redis() -> redis.Redis:
    """Get Redis client instance."""
    if redis_manager.client is None:
        raise RuntimeError("Redis not connected")
    return redis_manager.client
