"""Settings routes."""

from fastapi import APIRouter

from app.api.deps import CurrentUser
from app.models.settings import SettingsResponse, SettingsUpdate, FeatureSettings, SOSSettings, DeadManSwitchSettings
from app.services import settings_service

router = APIRouter()


@router.get("", response_model=SettingsResponse)
async def get_settings(current_user: CurrentUser):
    """Get user settings."""
    return await settings_service.get_settings(current_user.id)


@router.put("", response_model=SettingsResponse)
async def update_settings(current_user: CurrentUser, update_data: SettingsUpdate):
    """Update user settings."""
    return await settings_service.update_settings(current_user.id, update_data)


@router.get("/features", response_model=FeatureSettings)
async def get_features(current_user: CurrentUser):
    """Get feature toggles."""
    settings = await settings_service.get_settings(current_user.id)
    return settings.features


@router.put("/features", response_model=FeatureSettings)
async def update_features(current_user: CurrentUser, features: FeatureSettings):
    """Update feature toggles."""
    settings = await settings_service.update_settings(current_user.id, SettingsUpdate(features=features))
    return settings.features


@router.put("/sos", response_model=SOSSettings)
async def update_sos(current_user: CurrentUser, sos: SOSSettings):
    """Update SOS settings."""
    settings = await settings_service.update_settings(current_user.id, SettingsUpdate(sos=sos))
    return settings.sos


@router.put("/dead-man-switch", response_model=DeadManSwitchSettings)
async def update_dead_man_switch(current_user: CurrentUser, dead_man_switch: DeadManSwitchSettings):
    """Update dead-man switch settings."""
    settings = await settings_service.update_settings(current_user.id, SettingsUpdate(dead_man_switch=dead_man_switch))
    return settings.dead_man_switch

