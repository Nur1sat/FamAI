"""Evolution API client for WhatsApp integration."""
from typing import Optional, Dict, Any
from urllib.parse import urlparse, urlunparse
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

    def _candidate_base_urls(self) -> list[str]:
        """Return base URLs to try, including IPv6 loopback fallback for localhost."""
        urls = [self.base_url]

        try:
            parsed = urlparse(self.base_url)
        except Exception:
            return urls

        host = parsed.hostname
        if host not in {"localhost", "127.0.0.1"}:
            return urls

        if host == "::1":
            return urls

        port = parsed.port or (443 if parsed.scheme == "https" else 80)
        ipv6_netloc = f"[::1]:{port}"
        if parsed.username or parsed.password:
            userinfo = parsed.username or ""
            if parsed.password:
                userinfo = f"{userinfo}:{parsed.password}"
            ipv6_netloc = f"{userinfo}@{ipv6_netloc}"

        alt = urlunparse(parsed._replace(netloc=ipv6_netloc))
        if alt not in urls:
            urls.append(alt)
        return urls

    async def _request(
        self,
        method: str,
        endpoint: str,
        data: Optional[Dict] = None,
        params: Optional[Dict] = None,
    ) -> Dict[str, Any]:
        """Make HTTP request to Evolution API."""
        base_urls = self._candidate_base_urls()

        async with httpx.AsyncClient(timeout=30.0) as client:
            last_error: Exception | None = None
            for base_url in base_urls:
                url = f"{base_url}{endpoint}"
                try:
                    response = await client.request(
                        method=method,
                        url=url,
                        headers=self.headers,
                        json=data,
                        params=params,
                    )

                    # If we're accidentally talking to a local nginx (common when port 8080 is
                    # already in use on IPv4), retry via IPv6 loopback.
                    content_type = response.headers.get("content-type", "")
                    if response.status_code == 404 and "text/html" in content_type and base_url != base_urls[-1]:
                        body_preview = response.text[:500].lower()
                        if "nginx" in body_preview:
                            continue

                    response.raise_for_status()
                    return response.json()
                except httpx.HTTPStatusError as e:
                    last_error = e
                    logger.error(f"Evolution API error ({base_url}): {e.response.status_code} - {e.response.text}")
                    # For non-404 errors, don't retry.
                    if e.response.status_code != 404 or base_url == base_urls[-1]:
                        raise
                except Exception as e:
                    last_error = e
                    logger.error(f"Evolution API request failed ({base_url}): {e}")
                    if base_url == base_urls[-1]:
                        raise

            if last_error:
                raise last_error
            raise RuntimeError("Evolution API request failed")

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

    async def find_contacts(self, body: Optional[Dict[str, Any]] = None) -> Any:
        """Find contacts stored by Evolution (saved WhatsApp roster / chats)."""
        return await self._request("POST", f"/chat/findContacts/{self.instance_name}", data=body or {})

    async def find_chats(self, body: Optional[Dict[str, Any]] = None) -> Any:
        """Find chats stored by Evolution (includes groups and 1:1)."""
        return await self._request("POST", f"/chat/findChats/{self.instance_name}", data=body or {})

    async def find_messages(self, body: Dict[str, Any]) -> Any:
        """Find messages stored by Evolution (historic database)."""
        return await self._request("POST", f"/chat/findMessages/{self.instance_name}", data=body)

    async def get_contacts(self) -> Dict[str, Any]:
        """Get all contacts from WhatsApp (Evolution v2.3+ uses findContacts POST)."""
        return await self.find_contacts({})

    async def get_profile_picture(self, phone: str) -> Optional[str]:
        """Get profile picture URL for a phone number."""
        phone = phone.lstrip("+")
        try:
            result = await self._request(
                "POST",
                f"/chat/fetchProfilePictureUrl/{self.instance_name}",
                data={"number": phone},
            )
            return result.get("profilePictureUrl")
        except Exception:
            return None

    async def check_number_exists(self, phone: str) -> bool:
        """Check if a phone number exists on WhatsApp."""
        phone = phone.lstrip("+")
        try:
            result = await self._request(
                "POST",
                f"/chat/whatsappNumbers/{self.instance_name}",
                data={"numbers": [phone]},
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

    async def get_base64_from_media_message(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        """Resolve a media message to base64 via Evolution.

        Evolution expects a WhatsApp message-like payload. Different versions are a bit loose,
        so try a couple common shapes.
        """
        if not isinstance(payload, dict) or not payload:
            raise ValueError("payload must be a non-empty dict")

        endpoint = f"/chat/getBase64FromMediaMessage/{self.instance_name}"
        try:
            return await self._request("POST", endpoint, data=payload)
        except Exception:
            # Some deployments wrap under {"message": ...}
            return await self._request("POST", endpoint, data={"message": payload})


# Singleton instance
evolution_client = EvolutionAPIClient()
