"""Settings repository."""

from datetime import datetime, timezone
from typing import Optional

from app.db.mongodb import get_database
from app.models.settings import SettingsUpdate, FeatureSettings, SOSSettings, DeadManSwitchSettings


class SettingsRepository:
    """Repository for user settings stored in MongoDB."""

    @property
    def collection(self):
        return get_database()["user_settings"]

    async def get(self, user_id: str) -> Optional[dict]:
        return await self.collection.find_one({"user_id": user_id})

    async def upsert_defaults(self, user_id: str) -> dict:
        now = datetime.now(timezone.utc)
        doc = {
            "user_id": user_id,
            "features": FeatureSettings().model_dump(),
            "sos": SOSSettings().model_dump(),
            "dead_man_switch": DeadManSwitchSettings().model_dump(),
            "created_at": now,
            "updated_at": now,
        }
        await self.collection.update_one({"user_id": user_id}, {"$setOnInsert": doc}, upsert=True)
        return await self.collection.find_one({"user_id": user_id})  # type: ignore[return-value]

    async def update(self, user_id: str, update_data: SettingsUpdate) -> dict:
        now = datetime.now(timezone.utc)
        payload = update_data.model_dump(exclude_unset=True)
        update_dict = {}
        for key, value in payload.items():
            if value is None:
                continue
            update_dict[key] = value

        if update_dict:
            update_dict["updated_at"] = now
            await self.collection.update_one({"user_id": user_id}, {"$set": update_dict}, upsert=True)

        doc = await self.collection.find_one({"user_id": user_id})
        if not doc:
            return await self.upsert_defaults(user_id)
        return doc


settings_repo = SettingsRepository()

