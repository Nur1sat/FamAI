"""Pytest configuration and fixtures."""
from datetime import datetime, timezone
from contextlib import asynccontextmanager

import pytest
import pytest_asyncio
from httpx import AsyncClient, ASGITransport

from main import app
from app.api import deps
from app.models.user import UserResponse


@pytest_asyncio.fixture
async def client():
    """Create async test client."""
    original_lifespan = app.router.lifespan_context

    @asynccontextmanager
    async def _no_lifespan(_app):
        yield

    app.router.lifespan_context = _no_lifespan
    async with AsyncClient(
        transport=ASGITransport(app=app),
        base_url="http://test"
    ) as ac:
        yield ac
    app.router.lifespan_context = original_lifespan


@pytest_asyncio.fixture(autouse=True)
async def override_current_user():
    """Override auth dependency for tests."""

    async def _fake_user() -> UserResponse:
        now = datetime.now(timezone.utc)
        return UserResponse(
            id="test-user",
            email="test@example.com",
            name="Test User",
            phone="+10000000000",
            avatar=None,
            is_active=True,
            created_at=now,
            updated_at=now,
        )

    app.dependency_overrides[deps.get_current_user] = _fake_user
    yield
    app.dependency_overrides.pop(deps.get_current_user, None)
