"""Authentication service."""
from datetime import datetime, timedelta, timezone
from typing import Optional

import bcrypt
from jose import JWTError, jwt
from loguru import logger

from app.core.config import settings
from app.db.mongodb import get_database
from app.db.redis import get_redis
from app.models.user import (
    UserCreate,
    UserInDB,
    UserResponse,
    TokenResponse,
    TokenPayload,
)


def hash_password(password: str) -> str:
    """Hash a password using bcrypt."""
    password_bytes = password.encode("utf-8")
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(password_bytes, salt)
    return hashed.decode("utf-8")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a password against its hash."""
    password_bytes = plain_password.encode("utf-8")
    hashed_bytes = hashed_password.encode("utf-8")
    return bcrypt.checkpw(password_bytes, hashed_bytes)


def create_access_token(user_id: str) -> str:
    """Create JWT access token."""
    expire = datetime.now(timezone.utc) + timedelta(seconds=settings.JWT_ACCESS_EXPIRY)
    payload = {
        "sub": user_id,
        "exp": expire,
        "type": "access",
    }
    return jwt.encode(payload, settings.JWT_SECRET, algorithm=settings.JWT_ALGORITHM)


def create_refresh_token(user_id: str) -> str:
    """Create JWT refresh token."""
    expire = datetime.now(timezone.utc) + timedelta(seconds=settings.JWT_REFRESH_EXPIRY)
    payload = {
        "sub": user_id,
        "exp": expire,
        "type": "refresh",
    }
    return jwt.encode(payload, settings.JWT_SECRET, algorithm=settings.JWT_ALGORITHM)


def verify_token(token: str, token_type: str = "access") -> Optional[TokenPayload]:
    """Verify and decode a JWT token."""
    try:
        payload = jwt.decode(
            token, settings.JWT_SECRET, algorithms=[settings.JWT_ALGORITHM]
        )
        if payload.get("type") != token_type:
            return None
        return TokenPayload(**payload)
    except JWTError as e:
        logger.debug(f"Token verification failed: {e}")
        return None


async def get_user_by_email(email: str) -> Optional[dict]:
    """Get user from database by email."""
    db = get_database()
    return await db.users.find_one({"email": email})


async def get_user_by_id(user_id: str) -> Optional[dict]:
    """Get user from database by ID."""
    db = get_database()
    return await db.users.find_one({"_id": user_id})


async def get_user_by_phone(phone: str) -> Optional[dict]:
    """Get user from database by phone."""
    db = get_database()
    return await db.users.find_one({"phone": phone})


async def create_user(user_data: UserCreate) -> dict:
    """Create a new user in the database."""
    db = get_database()

    # Generate unique ID
    from bson import ObjectId

    user_id = str(ObjectId())

    now = datetime.now(timezone.utc)
    user_doc = {
        "_id": user_id,
        "email": user_data.email,
        "name": user_data.name,
        "hashed_password": hash_password(user_data.password),
        "avatar": None,
        "is_active": True,
        "created_at": now,
        "updated_at": now,
    }

    # Only set phone field if provided; this avoids unique-index collisions on `phone: null`.
    if user_data.phone:
        user_doc["phone"] = user_data.phone

    await db.users.insert_one(user_doc)
    return user_doc


def user_to_response(user_doc: dict) -> UserResponse:
    """Convert database user document to response model."""
    return UserResponse(
        id=user_doc["_id"],
        email=user_doc["email"],
        name=user_doc["name"],
        phone=user_doc.get("phone"),
        avatar=user_doc.get("avatar"),
        is_active=user_doc.get("is_active", True),
        created_at=user_doc["created_at"],
        updated_at=user_doc["updated_at"],
    )


async def authenticate_user(email: str, password: str) -> Optional[dict]:
    """Authenticate user by email and password."""
    user = await get_user_by_email(email)
    if not user:
        return None
    if not verify_password(password, user["hashed_password"]):
        return None
    if not user.get("is_active", True):
        return None
    return user


def create_tokens(user_id: str) -> TokenResponse:
    """Create access and refresh tokens for user."""
    return TokenResponse(
        access_token=create_access_token(user_id),
        refresh_token=create_refresh_token(user_id),
    )


async def blacklist_token(token: str, expiry_seconds: int) -> None:
    """Add token to blacklist in Redis."""
    redis = get_redis()
    await redis.setex(f"blacklist:{token}", expiry_seconds, "1")


async def is_token_blacklisted(token: str) -> bool:
    """Check if token is blacklisted."""
    redis = get_redis()
    return await redis.exists(f"blacklist:{token}") > 0
