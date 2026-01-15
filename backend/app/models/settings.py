"""User settings models."""

from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class FeatureSettings(BaseModel):
    """Feature toggles."""

    ai: bool = True
    whatsapp: bool = True
    business: bool = True
    tasks: bool = True
    events: bool = True


class SOSSettings(BaseModel):
    """SOS settings."""

    enabled: bool = False
    phone: Optional[str] = None  # target phone number for SOS calls


class DeadManSwitchSettings(BaseModel):
    """Dead-man switch settings."""

    enabled: bool = False
    check_in_interval_hours: int = 24
    last_check_in: Optional[datetime] = None


class SettingsResponse(BaseModel):
    """Settings response."""

    user_id: str
    features: FeatureSettings = FeatureSettings()
    sos: SOSSettings = SOSSettings()
    dead_man_switch: DeadManSwitchSettings = DeadManSwitchSettings()
    created_at: datetime
    updated_at: datetime


class SettingsUpdate(BaseModel):
    """Settings update."""

    features: Optional[FeatureSettings] = None
    sos: Optional[SOSSettings] = None
    dead_man_switch: Optional[DeadManSwitchSettings] = None

