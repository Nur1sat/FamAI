import pytest

from app.services import chat_service
from app.models.chat import ChatListResponse


@pytest.mark.asyncio
async def test_list_chats_returns_empty(client, monkeypatch):
    async def _fake_list_chats(*args, **kwargs):
        return ChatListResponse(items=[], total=0, page=1, page_size=20, total_pages=0)

    monkeypatch.setattr(chat_service, "list_chats", _fake_list_chats)

    resp = await client.get("/api/v1/chats?page=1&page_size=20")
    assert resp.status_code == 200
    assert resp.json()["items"] == []

