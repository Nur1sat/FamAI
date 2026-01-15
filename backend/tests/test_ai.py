from datetime import datetime, timezone

import pytest

from app.models.settings import SettingsResponse, FeatureSettings
from app.services import settings_service
from app.integrations.openai.client import openai_client


@pytest.mark.asyncio
async def test_ai_chat_returns_503_when_openai_not_configured(client, monkeypatch):
    async def _fake_settings(user_id: str) -> SettingsResponse:
        now = datetime.now(timezone.utc)
        return SettingsResponse(
            user_id=user_id,
            features=FeatureSettings(ai=True),
            sos={},
            dead_man_switch={},
            created_at=now,
            updated_at=now,
        )

    monkeypatch.setattr(settings_service, "get_settings", _fake_settings)

    resp = await client.post("/api/v1/ai/chat", json={"prompt": "hi"})
    assert resp.status_code == 503
    assert resp.json()["error"]["message"] == "OpenAI is not configured"


@pytest.mark.asyncio
async def test_ai_chat_success_with_mocked_openai(client, monkeypatch):
    async def _fake_settings(user_id: str) -> SettingsResponse:
        now = datetime.now(timezone.utc)
        return SettingsResponse(
            user_id=user_id,
            features=FeatureSettings(ai=True),
            sos={},
            dead_man_switch={},
            created_at=now,
            updated_at=now,
        )

    async def _fake_chat_completion(*args, **kwargs):
        return "hello"

    monkeypatch.setattr(settings_service, "get_settings", _fake_settings)
    monkeypatch.setattr(openai_client, "is_configured", lambda: True)
    monkeypatch.setattr(openai_client, "chat_completion", _fake_chat_completion)

    resp = await client.post("/api/v1/ai/chat", json={"prompt": "hi"})
    assert resp.status_code == 200
    assert resp.json() == {"reply": "hello"}

