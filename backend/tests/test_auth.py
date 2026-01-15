import pytest


@pytest.mark.asyncio
async def test_auth_me_works_with_overridden_user(client):
    resp = await client.get("/api/v1/auth/me")
    assert resp.status_code == 200
    body = resp.json()
    assert body["id"] == "test-user"
