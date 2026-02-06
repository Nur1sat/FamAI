"""Message utility routes (media retrieval, etc.)."""

from __future__ import annotations

from fastapi import APIRouter, HTTPException, status

from app.api.deps import CurrentUser
from app.db.mongodb import get_database
from app.db.repositories.message_repo import message_repo
from app.integrations.whatsapp.client import EvolutionAPIClient

router = APIRouter()


@router.get("/{message_id}/media")
async def get_message_media(current_user: CurrentUser, message_id: str):
    """Resolve a WhatsApp media message into a data URL via Evolution.

    This enables the frontend to render images/audio/video without directly exposing Evolution to browsers.
    """
    doc = await message_repo.find_by_id(message_id)
    if not doc or doc.get("user_id") != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Message not found")

    payload = doc.get("wa_payload")
    if not isinstance(payload, dict) or not payload:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Media payload not available for this message")

    db = get_database()
    instance = await db.whatsapp_instances.find_one({"user_id": current_user.id})
    instance_name = instance.get("instance_name") if isinstance(instance, dict) else None
    state = instance.get("connection_state") if isinstance(instance, dict) else None
    if not isinstance(instance_name, str) or not instance_name.strip() or state != "open":
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="WhatsApp is not connected")

    client = EvolutionAPIClient(instance_name)
    try:
        resp = await client.get_base64_from_media_message(payload)
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail=f"Failed to fetch media from Evolution: {e}")

    if not isinstance(resp, dict):
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail="Unexpected Evolution response for media")

    data_url = resp.get("dataUrl") or resp.get("data_url")
    base64_value = resp.get("base64") or resp.get("b64") or resp.get("data") or resp.get("mediaBase64")
    mime = resp.get("mimetype") or resp.get("mimeType") or resp.get("mime_type")

    if isinstance(data_url, str) and data_url.startswith("data:"):
        return {"data_url": data_url, "mime_type": mime}

    if isinstance(base64_value, str):
        b64 = base64_value.strip()
        if b64.startswith("data:"):
            return {"data_url": b64, "mime_type": mime}

        # If Evolution didn't tell us mime, try best-effort from the stored message payload.
        if not isinstance(mime, str) or not mime.strip():
            msg = payload.get("message")
            if isinstance(msg, dict):
                for k in ("imageMessage", "audioMessage", "videoMessage", "documentMessage"):
                    part = msg.get(k)
                    if isinstance(part, dict):
                        m = part.get("mimetype") or part.get("mimeType")
                        if isinstance(m, str) and m.strip():
                            mime = m
                            break

        mime_final = mime.strip() if isinstance(mime, str) and mime.strip() else "application/octet-stream"
        return {"data_url": f"data:{mime_final};base64,{b64}", "mime_type": mime_final}

    raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail="Evolution did not return base64 media")

