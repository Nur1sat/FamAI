"""Gift suggestions."""

import json
from typing import Any, Dict, List, Optional

from loguru import logger

from app.integrations.openai.client import openai_client


async def suggest_gifts(profile: Dict[str, Any], budget: Optional[str] = None) -> List[str]:
    """Suggest gifts based on contact profile."""
    if not openai_client.is_configured():
        interests = profile.get("interests") or []
        if interests:
            return [f"Something related to {interests[0]}"]
        return ["A thoughtful card", "A small personalized gift"]

    instructions = (
        "You are a gift assistant. Output JSON with key `gifts` as an array of strings. "
        "Keep suggestions realistic and specific."
    )
    payload = {"profile": profile, "budget": budget}
    try:
        raw = await openai_client.analyze_text(json.dumps(payload, ensure_ascii=False), instructions)
        parsed = json.loads(raw) if raw else {}
        gifts = parsed.get("gifts", [])
        return gifts if isinstance(gifts, list) else []
    except Exception as e:
        logger.warning(f"AI suggest_gifts failed, using fallback: {e}")
        return ["A thoughtful card", "A small personalized gift"]

