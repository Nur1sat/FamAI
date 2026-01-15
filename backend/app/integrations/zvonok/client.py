"""Zvonok client for SOS calls."""

from typing import Any, Dict, Optional

import httpx
from loguru import logger

from app.core.config import settings


class ZvonokClient:
    """Client for Zvonok API (best-effort integration)."""

    def __init__(
        self,
        api_key: Optional[str] = None,
        campaign_id: Optional[str] = None,
        base_url: Optional[str] = None,
    ):
        self.api_key = api_key if api_key is not None else settings.ZVONOK_API_KEY
        self.campaign_id = campaign_id if campaign_id is not None else settings.ZVONOK_CAMPAIGN_ID
        self.base_url = base_url if base_url is not None else settings.ZVONOK_API_URL

    def is_configured(self) -> bool:
        return bool(self.api_key and self.campaign_id and self.base_url)

    async def make_sos_call(self, phone: str, message: str) -> Dict[str, Any]:
        """Trigger an SOS call to a phone number."""
        if not self.is_configured():
            raise RuntimeError("Zvonok is not configured")

        payload = {
            "public_key": self.api_key,
            "campaign_id": self.campaign_id,
            "phone": phone,
            "text": message,
        }

        async with httpx.AsyncClient(timeout=30.0) as client:
            try:
                resp = await client.post(f"{self.base_url}/call", json=payload)
                resp.raise_for_status()
                return resp.json()
            except Exception as e:
                logger.error(f"Zvonok SOS call failed: {e}")
                raise


zvonok_client = ZvonokClient()

