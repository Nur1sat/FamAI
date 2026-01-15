import pytest

from app.services import contact_service
from app.models.contact import ContactListResponse


@pytest.mark.asyncio
async def test_list_contacts_returns_empty(client, monkeypatch):
    async def _fake_list_contacts(*args, **kwargs):
        return ContactListResponse(items=[], total=0, page=1, page_size=20, total_pages=0)

    monkeypatch.setattr(contact_service, "list_contacts", _fake_list_contacts)

    resp = await client.get("/api/v1/contacts?page=1&page_size=20")
    assert resp.status_code == 200
    assert resp.json()["items"] == []

