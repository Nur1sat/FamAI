"""Style learner."""

import json
from typing import Any, Dict, List

from loguru import logger

from app.integrations.openai.client import openai_client


async def learn_style(messages: List[str]) -> Dict[str, Any]:
    """Learn a style profile from recent outgoing messages."""
    if not messages:
        return {"tone": "neutral", "language": "auto", "rules": []}

    if not openai_client.is_configured():
        return {"tone": "neutral", "language": "auto", "rules": []}

    text = "\n\n".join(messages[:200])
    instructions = (
        "You are a writing-style analyzer. Output JSON with keys: "
        "`tone` (short string), `language` (e.g. en/ru/auto), "
        "`rules` (array of short bullet-like strings)."
    )
    try:
        raw = await openai_client.analyze_text(text, instructions)
        return json.loads(raw) if raw else {"tone": "neutral", "language": "auto", "rules": []}
    except Exception as e:
        logger.warning(f"AI learn_style failed, using fallback: {e}")
        return {"tone": "neutral", "language": "auto", "rules": []}

