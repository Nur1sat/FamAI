"""Evolution API client for WhatsApp integration."""
from typing import Optional, Dict, Any
import httpx
from loguru import logger

from app.core.config import settings


class EvolutionAPIClient:
    """Client for Evolution API v2."""

    def __init__(self, instance_name: str = "famai"):
        self.base_url = settings.EVOLUTION_API_URL
        self.api_key = settings.EVOLUTION_API_KEY
        self.instance_name = instance_name
        self.headers = {
            "apikey": self.api_key,
            "Content-Type": "application/json",
        }

    async def _request(
        self,
        method: str,
        endpoint: str,
        data: Optional[Dict] = None,
        params: Optional[Dict] = None,
    ) -> Dict[str, Any]:
        """Make HTTP request to Evolution API."""
        url = f"{self.base_url}{endpoint}"

        async with httpx.AsyncClient(timeout=30.0) as client:
            try:
                response = await client.request(
                    method=method,
                    url=url,
                    headers=self.headers,
                    json=data,
                    params=params,
                )
                response.raise_for_status()
                return response.json()
            except httpx.HTTPStatusError as e:
                logger.error(f"Evolution API error: {e.response.status_code} - {e.response.text}")
                raise
            except Exception as e:
                logger.error(f"Evolution API request failed: {e}")
                raise

    async def create_instance(self) -> Dict[str, Any]:
        """Create a new WhatsApp instance."""
        data = {
            "instanceName": self.instance_name,
            "qrcode": True,
            "integration": "WHATSAPP-BAILEYS",
        }
        return await self._request("POST", "/instance/create", data)

    async def get_instance_info(self) -> Dict[str, Any]:
        """Get instance information."""
        return await self._request("GET", f"/instance/fetchInstances", params={"instanceName": self.instance_name})

    async def get_connection_state(self) -> Dict[str, Any]:
        """Get connection state of the instance."""
        return await self._request("GET", f"/instance/connectionState/{self.instance_name}")

    async def get_qr_code(self) -> Dict[str, Any]:
        """Get QR code for WhatsApp connection."""
        return await self._request("GET", f"/instance/connect/{self.instance_name}")

    async def logout(self) -> Dict[str, Any]:
        """Logout from WhatsApp."""
        return await self._request("DELETE", f"/instance/logout/{self.instance_name}")

    async def delete_instance(self) -> Dict[str, Any]:
        """Delete the instance."""
        return await self._request("DELETE", f"/instance/delete/{self.instance_name}")

    async def send_text_message(
        self,
        phone: str,
        message: str,
        delay: int = 0,
    ) -> Dict[str, Any]:
        """Send a text message."""
        # Remove + from phone number if present
        phone = phone.lstrip("+")

        data = {
            "number": phone,
            "text": message,
            "delay": delay,
        }
        return await self._request("POST", f"/message/sendText/{self.instance_name}", data)

    async def send_media_message(
        self,
        phone: str,
        media_url: str,
        media_type: str,
        caption: Optional[str] = None,
        filename: Optional[str] = None,
    ) -> Dict[str, Any]:
        """Send a media message (image, video, audio, document)."""
        phone = phone.lstrip("+")

        data = {
            "number": phone,
            "mediatype": media_type,
            "media": media_url,
        }
        if caption:
            data["caption"] = caption
        if filename:
            data["fileName"] = filename

        return await self._request("POST", f"/message/sendMedia/{self.instance_name}", data)

    async def send_audio_message(
        self,
        phone: str,
        audio_url: str,
    ) -> Dict[str, Any]:
        """Send an audio message (voice note)."""
        phone = phone.lstrip("+")

        data = {
            "number": phone,
            "audio": audio_url,
        }
        return await self._request("POST", f"/message/sendWhatsAppAudio/{self.instance_name}", data)

    async def get_contacts(self) -> Dict[str, Any]:
        """Get all contacts from WhatsApp."""
        return await self._request("GET", f"/chat/fetchContacts/{self.instance_name}")

    async def get_profile_picture(self, phone: str) -> Optional[str]:
        """Get profile picture URL for a phone number."""
        phone = phone.lstrip("+")
        try:
            result = await self._request(
                "GET",
                f"/chat/fetchProfilePictureUrl/{self.instance_name}",
                params={"number": phone},
            )
            return result.get("profilePictureUrl")
        except Exception:
            return None

    async def check_number_exists(self, phone: str) -> bool:
        """Check if a phone number exists on WhatsApp."""
        phone = phone.lstrip("+")
        try:
            result = await self._request(
                "GET",
                f"/chat/whatsappNumbers/{self.instance_name}",
                params={"numbers": [phone]},
            )
            numbers = result.get("numbers", [])
            return len(numbers) > 0 and numbers[0].get("exists", False)
        except Exception:
            return False

    async def mark_message_as_read(self, message_id: str) -> Dict[str, Any]:
        """Mark a message as read."""
        data = {
            "readMessages": [{"id": message_id}],
        }
        return await self._request("POST", f"/chat/markMessageAsRead/{self.instance_name}", data)


# Singleton instance
evolution_client = EvolutionAPIClient()
