"""Message analyzer."""

import json
from typing import Any, Dict

from loguru import logger

from app.ai.fraud_detector import check_fraud_patterns
from app.ai.sos_detector import check_sos_triggers
from app.integrations.openai.client import openai_client


DEFAULT_ANALYSIS: Dict[str, Any] = {
    "sentiment": "neutral",
    "intent": "unknown",
    "entities": [],
    "sos": False,
    "fraud": False,
}


async def analyze_message(text: str) -> Dict[str, Any]:
    """Analyze message: sentiment, intent, entities + SOS/fraud flags."""
    sos = check_sos_triggers(text)
    fraud = check_fraud_patterns(text)

    if not openai_client.is_configured():
        result = dict(DEFAULT_ANALYSIS)
        result["sos"] = sos
        result["fraud"] = fraud
        return result

    instructions = (
        "Analyze the user's message and output JSON with keys: "
        "`sentiment` (positive|neutral|negative), `intent` (short string), "
        "`entities` (array of strings). Do not include extra keys."
    )
    try:
        raw = await openai_client.analyze_text(text, instructions)
        parsed = json.loads(raw) if raw else {}
        result = dict(DEFAULT_ANALYSIS)
        result.update({
            "sentiment": parsed.get("sentiment", "neutral"),
            "intent": parsed.get("intent", "unknown"),
            "entities": parsed.get("entities", []),
            "sos": sos,
            "fraud": fraud,
        })
        return result
    except Exception as e:
        logger.warning(f"AI analyze_message failed, using fallback: {e}")
        result = dict(DEFAULT_ANALYSIS)
        result["sos"] = sos
        result["fraud"] = fraud
        return result

