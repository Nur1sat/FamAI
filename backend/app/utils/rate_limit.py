"""Rate limiting helpers using Redis."""

from datetime import datetime, timezone

from fastapi import HTTPException, status

from app.db.redis import get_redis


async def rate_limit(key: str, limit: int, window_seconds: int) -> None:
    """Enforce a simple fixed-window rate limit."""
    try:
        redis = get_redis()
    except Exception:
        # If Redis isn't available, don't block requests.
        return

    window = int(datetime.now(timezone.utc).timestamp()) // window_seconds
    redis_key = f"rl:{key}:{window}"

    count = await redis.incr(redis_key)
    if count == 1:
        await redis.expire(redis_key, window_seconds)

    if count > limit:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Rate limit exceeded",
        )

