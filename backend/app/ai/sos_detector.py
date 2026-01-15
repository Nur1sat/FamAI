"""SOS detector."""

from typing import List


TRIGGER_WORDS: List[str] = [
    "help",
    "sos",
    "urgent",
    "emergency",
    "police",
    "ambulance",
    "fire",
    "suicide",
    "kill myself",
    "i want to die",
    "please help",
    "спаси",
    "срочно",
    "помоги",
    "помогите",
    "умираю",
    "суицид",
]


def check_sos_triggers(text: str) -> bool:
    """Return True if message looks like SOS."""
    lowered = (text or "").lower()
    return any(word in lowered for word in TRIGGER_WORDS)

