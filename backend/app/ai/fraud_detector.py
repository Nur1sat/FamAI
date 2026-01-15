"""Fraud detector."""

from typing import List


FRAUD_PATTERNS: List[str] = [
    "send me the code",
    "verification code",
    "otp",
    "bank account",
    "card number",
    "cvv",
    "transfer money",
    "wire transfer",
    "биткоин",
    "переведи деньги",
    "код из смс",
    "назови код",
]


def check_fraud_patterns(text: str) -> bool:
    """Return True if message looks like fraud/scam."""
    lowered = (text or "").lower()
    return any(p in lowered for p in FRAUD_PATTERNS)

