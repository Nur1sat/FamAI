"""Settings service."""

from typing import Optional

from app.db.repositories.settings_repo import settings_repo
from app.models.settings import SettingsResponse, SettingsUpdate


def _doc_to_response(doc: dict) -> SettingsResponse:
    return SettingsResponse(
        user_id=doc["user_id"],
        features=doc.get("features", {}),
        sos=doc.get("sos", {}),
        dead_man_switch=doc.get("dead_man_switch", {}),
        created_at=doc["created_at"],
        updated_at=doc["updated_at"],
    )


async def get_settings(user_id: str) -> SettingsResponse:
    doc = await settings_repo.get(user_id)
    if not doc:
        doc = await settings_repo.upsert_defaults(user_id)
    return _doc_to_response(doc)


async def update_settings(user_id: str, update_data: SettingsUpdate) -> SettingsResponse:
    doc = await settings_repo.update(user_id, update_data)
    return _doc_to_response(doc)

