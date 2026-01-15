"""Auto reply generator."""

from typing import Any, Dict, Optional

from app.integrations.openai.client import openai_client


async def generate_reply(
    incoming_text: str,
    style_profile: Optional[Dict[str, Any]] = None,
    context: Optional[Dict[str, Any]] = None,
) -> str:
    """Generate an auto-reply suggestion."""
    style_profile = style_profile or {"tone": "neutral", "language": "auto", "rules": []}
    context = context or {}

    if not openai_client.is_configured():
        return "Thanks! I’ll get back to you soon."

    system = (
        "You generate short, polite, context-aware replies. "
        "Follow the user's style profile and keep it natural."
    )
    user = (
        f"Incoming message:\n{incoming_text}\n\n"
        f"Style profile (JSON):\n{style_profile}\n\n"
        f"Context (JSON):\n{context}\n\n"
        "Return ONLY the reply text."
    )
    return await openai_client.chat_completion(
        messages=[{"role": "system", "content": system}, {"role": "user", "content": user}],
        temperature=0.7,
        max_tokens=300,
    )

