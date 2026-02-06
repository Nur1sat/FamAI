"""Compatibility routes for older/alternative frontends.

Some frontends expect a legacy `/api/*` prefix (without `/v1`) and a JSON login endpoint at `/api/login`.
This file provides a thin wrapper around the existing auth service.
"""

from typing import Optional

from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel

from app.api.deps import CurrentUser
from app.models.user import UserCreate, UserResponse, TokenResponse
from app.services.auth_service import (
    get_user_by_email,
    get_user_by_phone,
    create_user,
    authenticate_user,
    create_tokens,
    user_to_response,
)

router = APIRouter()


class LegacyLoginRequest(BaseModel):
    # Some frontends send `username`, others send `email`.
    email: Optional[str] = None
    username: Optional[str] = None
    password: str


@router.post("/login", response_model=TokenResponse)
async def login(credentials: LegacyLoginRequest):
    """Legacy JSON login (alias of /api/v1/auth/login/json)."""
    identifier = credentials.email or credentials.username
    if not identifier:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="email or username is required")

    user = await authenticate_user(identifier, credentials.password)
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Incorrect email or password")
    return create_tokens(user["_id"])


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register(user_data: UserCreate):
    """Legacy register (alias of /api/v1/auth/register)."""
    existing_user = await get_user_by_email(user_data.email)
    if existing_user:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email already registered")

    if user_data.phone:
        existing_phone = await get_user_by_phone(user_data.phone)
        if existing_phone:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Phone number already registered")

    user = await create_user(user_data)
    return user_to_response(user)


@router.get("/me", response_model=UserResponse)
async def me(current_user: CurrentUser):
    """Legacy current-user endpoint (alias of /api/v1/auth/me)."""
    return current_user
