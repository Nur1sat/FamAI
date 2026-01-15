#!/usr/bin/env python3
"""
End-to-end endpoint smoke test against a running backend.

This script is intentionally simple (no pytest) so it can be run in CI or locally.
"""

from __future__ import annotations

import asyncio
import json
import os
import sys
import time
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, Optional

import httpx


BASE_URL = os.environ.get("FAMAI_BASE_URL", "http://127.0.0.1:8000")


@dataclass
class Ctx:
    access_token: str
    refresh_token: str

    @property
    def headers(self) -> Dict[str, str]:
        return {"Authorization": f"Bearer {self.access_token}"}


def _now_suffix() -> str:
    return str(int(time.time()))

def _unique_phone() -> str:
    # E.164: "+" + 7..15 digits. Keep it deterministic-ish for test runs.
    n = int(time.time() * 1000) % 10**10
    return f"+1{n:010d}"


def _assert(condition: bool, message: str):
    if not condition:
        raise AssertionError(message)


async def _req(client: httpx.AsyncClient, method: str, path: str, *, headers=None, json_body=None, data=None, files=None):
    resp = await client.request(method, f"{BASE_URL}{path}", headers=headers, json=json_body, data=data, files=files)
    return resp


async def wait_for_health(client: httpx.AsyncClient, timeout_s: int = 30):
    deadline = time.time() + timeout_s
    while time.time() < deadline:
        try:
            resp = await _req(client, "GET", "/health")
            if resp.status_code == 200:
                return
        except Exception:
            pass
        await asyncio.sleep(1)
    raise RuntimeError(f"Backend not healthy at {BASE_URL}/health")


async def register_and_login(client: httpx.AsyncClient) -> Ctx:
    email = f"itest-{_now_suffix()}@example.com"
    password = "secret12"
    phone = _unique_phone()

    r = await _req(
        client,
        "POST",
        "/api/v1/auth/register",
        json_body={"email": email, "password": password, "name": "Integration Test", "phone": phone},
    )
    _assert(r.status_code == 201, f"register failed: {r.status_code} {r.text}")

    r = await _req(
        client,
        "POST",
        "/api/v1/auth/login/json",
        json_body={"email": email, "password": password},
    )
    _assert(r.status_code == 200, f"login/json failed: {r.status_code} {r.text}")
    tokens = r.json()
    return Ctx(access_token=tokens["access_token"], refresh_token=tokens["refresh_token"])


async def test_auth(client: httpx.AsyncClient, ctx: Ctx):
    r = await _req(client, "GET", "/api/v1/auth/me", headers=ctx.headers)
    _assert(r.status_code == 200, f"/auth/me failed: {r.status_code} {r.text}")

    r = await _req(client, "POST", "/api/v1/auth/refresh", json_body={"refresh_token": ctx.refresh_token})
    _assert(r.status_code == 200, f"/auth/refresh failed: {r.status_code} {r.text}")
    tokens = r.json()
    ctx.access_token = tokens["access_token"]
    ctx.refresh_token = tokens["refresh_token"]

async def test_logout(client: httpx.AsyncClient, ctx: Ctx):
    r = await _req(client, "POST", "/api/v1/auth/logout", headers=ctx.headers)
    _assert(r.status_code == 204, f"/auth/logout failed: {r.status_code} {r.text}")


async def test_contacts(client: httpx.AsyncClient, ctx: Ctx) -> str:
    r = await _req(
        client,
        "POST",
        "/api/v1/contacts",
        headers=ctx.headers,
        json_body={"name": "Bob", "phone": _unique_phone(), "tags": ["employee"], "position": "Ops"},
    )
    _assert(r.status_code == 201, f"create contact failed: {r.status_code} {r.text}")
    contact_id = r.json()["id"]

    r = await _req(client, "GET", "/api/v1/contacts", headers=ctx.headers)
    _assert(r.status_code == 200, f"list contacts failed: {r.status_code} {r.text}")

    r = await _req(client, "GET", f"/api/v1/contacts/{contact_id}", headers=ctx.headers)
    _assert(r.status_code == 200, f"get contact failed: {r.status_code} {r.text}")

    r = await _req(client, "PUT", f"/api/v1/contacts/{contact_id}", headers=ctx.headers, json_body={"notes": "hello"})
    _assert(r.status_code == 200, f"update contact failed: {r.status_code} {r.text}")

    r = await _req(client, "POST", f"/api/v1/contacts/{contact_id}/pause", headers=ctx.headers)
    _assert(r.status_code == 200, f"pause contact failed: {r.status_code} {r.text}")

    r = await _req(client, "POST", f"/api/v1/contacts/{contact_id}/resume", headers=ctx.headers)
    _assert(r.status_code == 200, f"resume contact failed: {r.status_code} {r.text}")

    r = await _req(client, "POST", f"/api/v1/contacts/{contact_id}/interaction", headers=ctx.headers)
    _assert(r.status_code == 200, f"interaction failed: {r.status_code} {r.text}")

    r = await _req(client, "GET", "/api/v1/contacts/search/Bob", headers=ctx.headers)
    _assert(r.status_code == 200, f"search contacts failed: {r.status_code} {r.text}")

    return contact_id


async def test_chats_and_messages(client: httpx.AsyncClient, ctx: Ctx, contact_id: str) -> str:
    r = await _req(client, "POST", f"/api/v1/chats/contact/{contact_id}", headers=ctx.headers)
    _assert(r.status_code == 200, f"get_or_create_chat failed: {r.status_code} {r.text}")
    chat_id = r.json()["id"]

    r = await _req(client, "GET", "/api/v1/chats", headers=ctx.headers)
    _assert(r.status_code == 200, f"list chats failed: {r.status_code} {r.text}")

    r = await _req(client, "GET", f"/api/v1/chats/{chat_id}", headers=ctx.headers)
    _assert(r.status_code == 200, f"get chat failed: {r.status_code} {r.text}")

    r = await _req(client, "POST", f"/api/v1/chats/{chat_id}/pin", headers=ctx.headers)
    _assert(r.status_code == 200, f"pin chat failed: {r.status_code} {r.text}")

    r = await _req(client, "POST", f"/api/v1/chats/{chat_id}/mute", headers=ctx.headers)
    _assert(r.status_code == 200, f"mute chat failed: {r.status_code} {r.text}")

    r = await _req(
        client,
        "POST",
        f"/api/v1/chats/{chat_id}/messages",
        headers=ctx.headers,
        json_body={"chat_id": chat_id, "content": "hi", "message_type": "text"},
    )
    _assert(r.status_code == 201, f"send message failed: {r.status_code} {r.text}")

    r = await _req(client, "GET", f"/api/v1/chats/{chat_id}/messages", headers=ctx.headers)
    _assert(r.status_code == 200, f"get messages failed: {r.status_code} {r.text}")

    r = await _req(client, "POST", f"/api/v1/chats/{chat_id}/read", headers=ctx.headers)
    _assert(r.status_code == 200, f"mark read failed: {r.status_code} {r.text}")

    r = await _req(client, "GET", "/api/v1/chats/unread-count", headers=ctx.headers)
    _assert(r.status_code == 200, f"unread-count failed: {r.status_code} {r.text}")

    r = await _req(client, "POST", f"/api/v1/chats/{chat_id}/unpin", headers=ctx.headers)
    _assert(r.status_code == 200, f"unpin chat failed: {r.status_code} {r.text}")

    r = await _req(client, "POST", f"/api/v1/chats/{chat_id}/unmute", headers=ctx.headers)
    _assert(r.status_code == 200, f"unmute chat failed: {r.status_code} {r.text}")

    return chat_id


async def test_tasks(client: httpx.AsyncClient, ctx: Ctx, contact_id: str) -> str:
    r = await _req(
        client,
        "POST",
        "/api/v1/tasks",
        headers=ctx.headers,
        json_body={"title": "Do thing", "description": "Please do", "assignee_id": contact_id, "priority": "high"},
    )
    _assert(r.status_code == 201, f"create task failed: {r.status_code} {r.text}")
    task_id = r.json()["id"]

    past_deadline = (datetime.now(timezone.utc) - timedelta(days=1)).isoformat()
    r = await _req(
        client,
        "POST",
        "/api/v1/tasks",
        headers=ctx.headers,
        json_body={
            "title": "Overdue",
            "assignee_id": contact_id,
            "deadline": past_deadline,
            "priority": "low",
        },
    )
    _assert(r.status_code == 201, f"create overdue task failed: {r.status_code} {r.text}")

    r = await _req(client, "GET", "/api/v1/tasks", headers=ctx.headers)
    _assert(r.status_code == 200, f"list tasks failed: {r.status_code} {r.text}")

    r = await _req(client, "GET", f"/api/v1/tasks/{task_id}", headers=ctx.headers)
    _assert(r.status_code == 200, f"get task failed: {r.status_code} {r.text}")

    r = await _req(client, "PUT", f"/api/v1/tasks/{task_id}", headers=ctx.headers, json_body={"description": "Updated"})
    _assert(r.status_code == 200, f"update task failed: {r.status_code} {r.text}")

    r = await _req(client, "POST", f"/api/v1/tasks/{task_id}/status", headers=ctx.headers, json_body={"status": "in_progress"})
    _assert(r.status_code == 200, f"update status failed: {r.status_code} {r.text}")

    r = await _req(client, "POST", f"/api/v1/tasks/{task_id}/log", headers=ctx.headers, json_body={"content": "Did work", "duration_minutes": 15})
    _assert(r.status_code == 200, f"add work log failed: {r.status_code} {r.text}")

    r = await _req(client, "GET", f"/api/v1/tasks/employee/{contact_id}", headers=ctx.headers)
    _assert(r.status_code == 200, f"tasks by employee failed: {r.status_code} {r.text}")

    r = await _req(client, "GET", "/api/v1/tasks/overdue", headers=ctx.headers)
    _assert(r.status_code == 200, f"overdue tasks failed: {r.status_code} {r.text}")

    return task_id


async def test_events(client: httpx.AsyncClient, ctx: Ctx, contact_id: str):
    now = datetime.now(timezone.utc)
    start = (now + timedelta(days=2)).isoformat()
    end = (now + timedelta(days=2, hours=1)).isoformat()

    # Create a contact with birthday for /events/birthdays
    r = await _req(
        client,
        "POST",
        "/api/v1/contacts",
        headers=ctx.headers,
        json_body={"name": "Alice", "phone": _unique_phone(), "birthday": {"day": 1, "month": 1, "year": 2000}},
    )
    _assert(r.status_code == 201, f"create contact with birthday failed: {r.status_code} {r.text}")

    r = await _req(
        client,
        "POST",
        "/api/v1/events",
        headers=ctx.headers,
        json_body={
            "title": "Meeting",
            "event_type": "meeting",
            "start_date": start,
            "end_date": end,
            "all_day": False,
            "contact_ids": [contact_id],
            "reminders": [{"enabled": True, "days_before": 0, "hours_before": 0, "minutes_before": 0, "notification_type": "whatsapp"}],
        },
    )
    _assert(r.status_code == 201, f"create event failed: {r.status_code} {r.text}")
    event_id = r.json()["id"]

    r = await _req(
        client,
        "GET",
        "/api/v1/events",
        headers=ctx.headers,
        json_body=None,
    )
    # list_events requires query params; use defaults (it sets start/end default_factory)
    _assert(r.status_code == 200, f"list events failed: {r.status_code} {r.text}")

    r = await _req(client, "GET", f"/api/v1/events/{event_id}", headers=ctx.headers)
    _assert(r.status_code == 200, f"get event failed: {r.status_code} {r.text}")

    r = await _req(client, "PUT", f"/api/v1/events/{event_id}", headers=ctx.headers, json_body={"location": "Office"})
    _assert(r.status_code == 200, f"update event failed: {r.status_code} {r.text}")

    r = await _req(client, "POST", f"/api/v1/events/{event_id}/complete", headers=ctx.headers)
    _assert(r.status_code == 200, f"complete event failed: {r.status_code} {r.text}")

    r = await _req(client, "GET", "/api/v1/events/upcoming", headers=ctx.headers)
    _assert(r.status_code == 200, f"upcoming events failed: {r.status_code} {r.text}")

    r = await _req(client, "GET", "/api/v1/events/birthdays", headers=ctx.headers)
    _assert(r.status_code == 200, f"birthdays failed: {r.status_code} {r.text}")

    r = await _req(client, "DELETE", f"/api/v1/events/{event_id}", headers=ctx.headers)
    _assert(r.status_code == 204, f"delete event failed: {r.status_code} {r.text}")


async def test_business(client: httpx.AsyncClient, ctx: Ctx):
    r = await _req(client, "PUT", "/api/v1/business", headers=ctx.headers, json_body={"name": "My Biz", "industry": "Retail"})
    _assert(r.status_code == 200, f"put business failed: {r.status_code} {r.text}")

    r = await _req(client, "GET", "/api/v1/business", headers=ctx.headers)
    _assert(r.status_code == 200, f"get business failed: {r.status_code} {r.text}")

    r = await _req(client, "POST", "/api/v1/business/products", headers=ctx.headers, json_body={"name": "Widget", "price": 10.0, "currency": "USD"})
    _assert(r.status_code == 201, f"create product failed: {r.status_code} {r.text}")
    product_id = r.json()["id"]

    r = await _req(client, "GET", "/api/v1/business/products", headers=ctx.headers)
    _assert(r.status_code == 200, f"list products failed: {r.status_code} {r.text}")

    r = await _req(client, "PUT", f"/api/v1/business/products/{product_id}", headers=ctx.headers, json_body={"price": 12.5})
    _assert(r.status_code == 200, f"update product failed: {r.status_code} {r.text}")

    r = await _req(client, "POST", "/api/v1/business/orders", headers=ctx.headers, json_body={"items": [{"name": "Widget", "quantity": 2, "price": 12.5, "currency": "USD"}], "status": "new"})
    _assert(r.status_code == 201, f"create order failed: {r.status_code} {r.text}")
    order_id = r.json()["id"]

    r = await _req(client, "GET", "/api/v1/business/orders", headers=ctx.headers)
    _assert(r.status_code == 200, f"list orders failed: {r.status_code} {r.text}")

    r = await _req(client, "PUT", f"/api/v1/business/orders/{order_id}", headers=ctx.headers, json_body={"status": "paid"})
    _assert(r.status_code == 200, f"update order failed: {r.status_code} {r.text}")

    r = await _req(client, "DELETE", f"/api/v1/business/products/{product_id}", headers=ctx.headers)
    _assert(r.status_code == 204, f"delete product failed: {r.status_code} {r.text}")


async def test_settings(client: httpx.AsyncClient, ctx: Ctx):
    r = await _req(client, "GET", "/api/v1/settings", headers=ctx.headers)
    _assert(r.status_code == 200, f"get settings failed: {r.status_code} {r.text}")

    r = await _req(client, "GET", "/api/v1/settings/features", headers=ctx.headers)
    _assert(r.status_code == 200, f"get features failed: {r.status_code} {r.text}")

    r = await _req(client, "PUT", "/api/v1/settings/features", headers=ctx.headers, json_body={"ai": False, "whatsapp": True, "business": True, "tasks": True, "events": True})
    _assert(r.status_code == 200, f"put features failed: {r.status_code} {r.text}")

    r = await _req(client, "PUT", "/api/v1/settings/sos", headers=ctx.headers, json_body={"enabled": False, "phone": None})
    _assert(r.status_code == 200, f"put sos failed: {r.status_code} {r.text}")

    r = await _req(client, "PUT", "/api/v1/settings/dead-man-switch", headers=ctx.headers, json_body={"enabled": False, "check_in_interval_hours": 24, "last_check_in": None})
    _assert(r.status_code == 200, f"put dead-man-switch failed: {r.status_code} {r.text}")


async def test_ai(client: httpx.AsyncClient, ctx: Ctx, contact_id: str):
    # AI is disabled from settings test; re-enable it for AI checks.
    r = await _req(client, "PUT", "/api/v1/settings/features", headers=ctx.headers, json_body={"ai": True, "whatsapp": True, "business": True, "tasks": True, "events": True})
    _assert(r.status_code == 200, f"re-enable ai failed: {r.status_code} {r.text}")

    r = await _req(client, "POST", "/api/v1/ai/find-contacts", headers=ctx.headers, json_body={"query": "Bob"})
    _assert(r.status_code == 200, f"ai/find-contacts failed: {r.status_code} {r.text}")

    r = await _req(client, "POST", "/api/v1/ai/suggest-gifts", headers=ctx.headers, json_body={"contact_id": contact_id})
    _assert(r.status_code == 200, f"ai/suggest-gifts failed: {r.status_code} {r.text}")

    # Endpoints requiring OpenAI should return 503 if not configured.
    r = await _req(client, "POST", "/api/v1/ai/chat", headers=ctx.headers, json_body={"prompt": "hi"})
    if os.environ.get("OPENAI_API_KEY"):
        _assert(r.status_code == 200, f"ai/chat failed: {r.status_code} {r.text}")
    else:
        _assert(r.status_code == 503, f"ai/chat unexpected: {r.status_code} {r.text}")

    r = await _req(client, "POST", "/api/v1/ai/analyze-contact", headers=ctx.headers, json_body={"contact_id": contact_id})
    if os.environ.get("OPENAI_API_KEY"):
        _assert(r.status_code == 200, f"ai/analyze-contact failed: {r.status_code} {r.text}")
    else:
        _assert(r.status_code == 503, f"ai/analyze-contact unexpected: {r.status_code} {r.text}")

    r = await _req(client, "POST", "/api/v1/ai/plan-event", headers=ctx.headers, json_body={"prompt": "Plan a meeting tomorrow at 10"})
    if os.environ.get("OPENAI_API_KEY"):
        _assert(r.status_code == 200, f"ai/plan-event failed: {r.status_code} {r.text}")
    else:
        _assert(r.status_code == 503, f"ai/plan-event unexpected: {r.status_code} {r.text}")

    r = await _req(client, "POST", "/api/v1/ai/generate-reply", headers=ctx.headers, json_body={"contact_id": contact_id, "incoming_text": "How much is it?"})
    _assert(r.status_code == 200, f"ai/generate-reply failed: {r.status_code} {r.text}")

    r = await _req(client, "GET", "/api/v1/ai/digest", headers=ctx.headers)
    _assert(r.status_code == 200, f"ai/digest failed: {r.status_code} {r.text}")

    # voice-to-text: if OpenAI not configured -> 503, else 200 (we upload a dummy file either way)
    files = {"file": ("audio.wav", b"not-a-real-wav", "audio/wav")}
    r = await _req(client, "POST", "/api/v1/ai/voice-to-text", headers=ctx.headers, files=files)
    if os.environ.get("OPENAI_API_KEY"):
        _assert(r.status_code == 200, f"ai/voice-to-text failed: {r.status_code} {r.text}")
    else:
        _assert(r.status_code == 503, f"ai/voice-to-text unexpected: {r.status_code} {r.text}")


async def test_whatsapp(client: httpx.AsyncClient, ctx: Ctx):
    r = await _req(client, "GET", "/api/v1/whatsapp/status", headers=ctx.headers)
    _assert(r.status_code == 200, f"whatsapp/status failed: {r.status_code} {r.text}")

    # qr: requires Evolution API key.
    r = await _req(client, "GET", "/api/v1/whatsapp/qr", headers=ctx.headers)
    if os.environ.get("EVOLUTION_API_KEY"):
        _assert(r.status_code == 200, f"whatsapp/qr failed: {r.status_code} {r.text}")
    else:
        _assert(r.status_code == 503, f"whatsapp/qr unexpected: {r.status_code} {r.text}")

    # webhook: should return ok even for unknown event
    r = await _req(
        client,
        "POST",
        "/api/v1/whatsapp/webhook",
        json_body={"event": "unknown.event", "instance": "x", "data": {}},
    )
    _assert(r.status_code == 200, f"whatsapp/webhook failed: {r.status_code} {r.text}")


async def test_websocket(ctx: Ctx):
    try:
        import websockets  # type: ignore
    except Exception:
        print("SKIP websocket: websockets package not available")
        return

    ws_url = BASE_URL.replace("http://", "ws://").replace("https://", "wss://")
    ws_url = f"{ws_url}/api/v1/ws?token={ctx.access_token}"

    async with websockets.connect(ws_url) as ws:
        await ws.send(json.dumps({"event": "ping"}))
        msg = await asyncio.wait_for(ws.recv(), timeout=5)
        payload = json.loads(msg)
        _assert(payload.get("event") == "pong", f"unexpected ws payload: {payload}")


async def main():
    async with httpx.AsyncClient(timeout=30.0) as client:
        await wait_for_health(client)
        ctx = await register_and_login(client)

        # Auth
        await test_auth(client, ctx)

        # Contacts + chats
        contact_id = await test_contacts(client, ctx)
        chat_id = await test_chats_and_messages(client, ctx, contact_id)
        _assert(chat_id, "chat_id missing")

        # Tasks
        task_id = await test_tasks(client, ctx, contact_id)
        _assert(task_id, "task_id missing")

        # Events
        await test_events(client, ctx, contact_id)

        # Business + settings + AI
        await test_business(client, ctx)
        await test_settings(client, ctx)
        await test_ai(client, ctx, contact_id)

        # WhatsApp + WebSocket
        await test_whatsapp(client, ctx)
        await test_websocket(ctx)
        await test_logout(client, ctx)

    print("ALL ENDPOINT SMOKE TESTS PASSED")


if __name__ == "__main__":
    try:
        asyncio.run(main())
    except Exception as e:
        print(f"FAILED: {e}", file=sys.stderr)
        sys.exit(1)
