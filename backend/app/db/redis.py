"""Redis connection management."""

from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from typing import Optional

import redis.asyncio as redis
from loguru import logger

from app.core.config import settings


@dataclass
class _Entry:
    value: str
    expires_at: Optional[datetime] = None


class InMemoryRedis:
    """Tiny async Redis-like fallback for local dev/tests.

    Covers only the subset this codebase uses: `setex`, `exists`, `incr`, `expire`, `ping`, `close`.
    """

    def __init__(self):
        self._store: dict[str, _Entry] = {}

    def _now(self) -> datetime:
        return datetime.now(timezone.utc)

    def _purge_if_expired(self, key: str) -> None:
        ent = self._store.get(key)
        if not ent:
            return
        if ent.expires_at and ent.expires_at <= self._now():
            self._store.pop(key, None)

    async def ping(self) -> bool:
        return True

    async def close(self) -> None:
        return None

    async def setex(self, key: str, seconds: int, value: str) -> bool:
        self._store[key] = _Entry(
            value=str(value),
            expires_at=self._now() + timedelta(seconds=int(seconds)),
        )
        return True

    async def exists(self, key: str) -> int:
        self._purge_if_expired(key)
        return 1 if key in self._store else 0

    async def incr(self, key: str) -> int:
        self._purge_if_expired(key)
        ent = self._store.get(key)
        if not ent:
            self._store[key] = _Entry(value="1", expires_at=None)
            return 1
        try:
            n = int(ent.value)
        except Exception:
            n = 0
        n += 1
        ent.value = str(n)
        return n

    async def expire(self, key: str, seconds: int) -> bool:
        self._purge_if_expired(key)
        ent = self._store.get(key)
        if not ent:
            return False
        ent.expires_at = self._now() + timedelta(seconds=int(seconds))
        return True


class RedisManager:
    """Redis connection manager."""

    client: redis.Redis | None = None
    fallback: InMemoryRedis | None = None


redis_manager = RedisManager()


def _get_fallback() -> InMemoryRedis:
    if redis_manager.fallback is None:
        redis_manager.fallback = InMemoryRedis()
    return redis_manager.fallback


async def connect_to_redis() -> None:
    """Create Redis connection."""
    logger.info(f"Connecting to Redis: {settings.REDIS_URL}")
    try:
        redis_manager.client = redis.from_url(
            settings.REDIS_URL,
            encoding="utf-8",
            decode_responses=True,
        )
        await redis_manager.client.ping()
        logger.info("Connected to Redis")
    except Exception as e:
        redis_manager.client = None
        logger.warning(f"Redis unavailable; using in-memory fallback. Error: {e}")


async def close_redis_connection() -> None:
    """Close Redis connection."""
    if redis_manager.client:
        await redis_manager.client.close()
        logger.info("Closed Redis connection")
    if redis_manager.fallback:
        await redis_manager.fallback.close()


def get_redis() -> redis.Redis:
    """Get Redis client instance."""
    if redis_manager.client is not None:
        return redis_manager.client
    # Local-dev fallback: lets auth token blacklist + rate limiting work without a redis server.
    return _get_fallback()  # type: ignore[return-value]
