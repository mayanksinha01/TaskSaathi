"""Redis connection management.

Exposes a lazily-created async Redis client plus FastAPI lifespan helpers.
Used for caching, rate limiting, and as the Celery broker/result backend.
"""
from __future__ import annotations

from typing import Optional

from redis.asyncio import Redis

from app.config import settings
from app.core.logging import get_logger

logger = get_logger(__name__)

_redis_client: Optional[Redis] = None


def get_redis() -> Redis:
    """Return the process-wide async Redis client, creating it if needed."""
    global _redis_client
    if _redis_client is None:
        _redis_client = Redis.from_url(
            settings.REDIS_URL,
            encoding="utf-8",
            decode_responses=True,
        )
        logger.debug("Redis client created for %s", settings.REDIS_URL)
    return _redis_client


async def close_redis() -> None:
    """Close the Redis client on application shutdown."""
    global _redis_client
    if _redis_client is not None:
        await _redis_client.aclose()
        _redis_client = None
        logger.debug("Redis client closed")
