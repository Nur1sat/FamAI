"""MongoDB connection management."""
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from loguru import logger

from app.core.config import settings


class MongoDB:
    """MongoDB connection manager."""

    client: AsyncIOMotorClient | None = None
    db: AsyncIOMotorDatabase | None = None


mongodb = MongoDB()


async def connect_to_mongo() -> None:
    """Create database connection."""
    logger.info(f"Connecting to MongoDB: {settings.MONGODB_URL}")
    mongodb.client = AsyncIOMotorClient(settings.MONGODB_URL)
    mongodb.db = mongodb.client[settings.MONGODB_DB_NAME]
    logger.info("Connected to MongoDB")


async def close_mongo_connection() -> None:
    """Close database connection."""
    if mongodb.client:
        mongodb.client.close()
        logger.info("Closed MongoDB connection")


def get_database() -> AsyncIOMotorDatabase:
    """Get database instance."""
    if mongodb.db is None:
        raise RuntimeError("Database not connected")
    return mongodb.db
