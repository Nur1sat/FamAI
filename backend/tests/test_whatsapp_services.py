import pytest


class _FakeCollection:
    def __init__(self, initial=None):
        self._docs = list(initial or [])

    async def find_one(self, query):
        for doc in self._docs:
            ok = True
            for k, v in query.items():
                if doc.get(k) != v:
                    ok = False
                    break
            if ok:
                return doc
        return None

    async def insert_one(self, doc):
        self._docs.append(dict(doc))
        return {"inserted_id": doc.get("_id")}

    async def update_one(self, query, update):
        doc = await self.find_one(query)
        if not doc:
            return {"matched_count": 0}
        if "$set" in update:
            doc.update(update["$set"])
        return {"matched_count": 1}

    async def update_many(self, query, update):
        matched = 0
        for doc in self._docs:
            ok = True
            for k, v in query.items():
                if doc.get(k) != v:
                    ok = False
                    break
            if not ok:
                continue
            matched += 1
            if "$set" in update:
                doc.update(update["$set"])
        return {"matched_count": matched}


class _FakeDB:
    def __init__(self, *, users=None, whatsapp_instances=None, contacts=None, chats=None, messages=None):
        self.users = _FakeCollection(users)
        self.whatsapp_instances = _FakeCollection(whatsapp_instances)
        self.contacts = _FakeCollection(contacts)
        self.chats = _FakeCollection(chats)
        self.messages = _FakeCollection(messages)


@pytest.mark.asyncio
async def test_sync_contacts_imports_missing_contacts(monkeypatch):
    from app.services.whatsapp_sync_service import sync_contacts_from_whatsapp
    import app.services.whatsapp_sync_service as wa_sync_module
    from app.db.repositories.contact_repo import contact_repo
    from app.services import contact_service
    from app.integrations.whatsapp.client import EvolutionAPIClient

    db = _FakeDB(
        users=[{"_id": "u1", "name": "Me", "phone": "+10000000000"}],
        whatsapp_instances=[{"instance_name": "inst1"}],
        contacts=[],
        chats=[],
    )
    monkeypatch.setattr(wa_sync_module, "get_database", lambda: db)

    async def _fake_get_contacts(self):
        return {
            "contacts": [
                {"remoteJid": "77771234567@s.whatsapp.net", "pushName": "Alice"},
            ]
        }

    monkeypatch.setattr(EvolutionAPIClient, "get_contacts", _fake_get_contacts)

    async def _fake_find_by_phone(phone, user_id):
        return None

    async def _fake_create_contact(user_id, payload):
        class _Obj:
            id = "c1"

        return _Obj()

    updated = {}

    async def _fake_update_whatsapp_id(contact_id, user_id, wa_jid):
        updated["contact_id"] = contact_id
        updated["user_id"] = user_id
        updated["wa_jid"] = wa_jid

    monkeypatch.setattr(contact_repo, "find_by_phone", _fake_find_by_phone)
    monkeypatch.setattr(contact_service, "create_contact", _fake_create_contact)
    monkeypatch.setattr(contact_repo, "update_whatsapp_id", _fake_update_whatsapp_id)

    result = await sync_contacts_from_whatsapp(user_id="u1", instance_name="inst1", min_interval_minutes=0)
    assert result["status"] == "ok"
    assert result["imported"] == 1
    assert updated["contact_id"] == "c1"
    assert updated["wa_jid"] == "77771234567@s.whatsapp.net"


@pytest.mark.asyncio
async def test_import_history_creates_messages(monkeypatch):
    from datetime import datetime, timezone

    from app.services.whatsapp_history_service import import_history_from_whatsapp
    import app.services.whatsapp_history_service as wa_hist_module
    from app.db.repositories.contact_repo import contact_repo
    from app.db.repositories.message_repo import message_repo
    from app.services import chat_service
    from app.integrations.whatsapp.client import EvolutionAPIClient

    now = datetime.now(timezone.utc)
    db = _FakeDB(
        users=[{"_id": "u1", "name": "Me"}],
        whatsapp_instances=[{"instance_name": "inst1"}],
        contacts=[{"_id": "c1", "user_id": "u1", "phone": "+77771234567", "name": "Alice"}],
        chats=[{"_id": "chat1", "user_id": "u1", "contact_id": "c1"}],
    )
    monkeypatch.setattr(wa_hist_module, "get_database", lambda: db)

    # Avoid contact sync side effects in this unit test.
    async def _noop_sync(**kwargs):
        return {"status": "ok"}

    monkeypatch.setattr(wa_hist_module, "sync_contacts_from_whatsapp", _noop_sync)

    async def _fake_find_chats(self, body):
        return [{"remoteJid": "77771234567@s.whatsapp.net", "pushName": "Alice"}]

    calls = {"find_messages": 0, "created": []}

    async def _fake_find_messages(self, body):
        calls["find_messages"] += 1
        if calls["find_messages"] > 1:
            return {"messages": {"records": []}}
        return {
            "messages": {
                "records": [
                    {
                        "key": {"id": "wa1", "fromMe": False, "remoteJid": "77771234567@s.whatsapp.net"},
                        "messageTimestamp": int(now.timestamp()),
                        "messageType": "conversation",
                        "message": {"conversation": "hi"},
                        "pushName": "Alice",
                    }
                ]
            }
        }

    monkeypatch.setattr(EvolutionAPIClient, "find_chats", _fake_find_chats)
    monkeypatch.setattr(EvolutionAPIClient, "find_messages", _fake_find_messages)

    async def _fake_find_by_phone(phone, user_id):
        return {"_id": "c1", "user_id": "u1", "phone": "+77771234567", "name": "Alice"}

    monkeypatch.setattr(contact_repo, "find_by_phone", _fake_find_by_phone)
    async def _noop_update_whatsapp_id(contact_id, user_id, wa_jid):
        return None
    monkeypatch.setattr(contact_repo, "update_whatsapp_id", _noop_update_whatsapp_id)

    async def _fake_get_or_create_chat(user_id, contact_id):
        class _Chat:
            id = "chat1"

        return _Chat()

    monkeypatch.setattr(chat_service, "get_or_create_chat", _fake_get_or_create_chat)

    seen = set()

    async def _fake_find_by_whatsapp_id(wa_id):
        return wa_id if wa_id in seen else None

    async def _fake_create(**kwargs):
        seen.add(kwargs["whatsapp_message_id"])
        calls["created"].append(kwargs)
        return {"_id": "m1"}

    monkeypatch.setattr(message_repo, "find_by_whatsapp_id", _fake_find_by_whatsapp_id)
    monkeypatch.setattr(message_repo, "create", _fake_create)

    result = await import_history_from_whatsapp(
        user_id="u1",
        instance_name="inst1",
        days=None,
        max_chats=1,
        max_messages_per_chat=10,
        min_interval_hours=0,
    )
    assert result["status"] == "ok"
    assert result["imported_messages"] == 1
    assert calls["created"][0]["content"] == "hi"
