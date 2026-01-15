"""Application configuration using pydantic-settings."""
from functools import lru_cache
from typing import List

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
    )

    # App
    APP_NAME: str = "FamAI"
    APP_ENV: str = "development"
    APP_URL: str = "http://localhost:3000"
    API_URL: str = "http://localhost:8000"

    # Security
    JWT_SECRET: str = "change-me-in-production"
    JWT_ACCESS_EXPIRY: int = 3600
    JWT_REFRESH_EXPIRY: int = 604800
    JWT_ALGORITHM: str = "HS256"

    # CORS
    CORS_ORIGINS: List[str] = ["http://localhost:3000"]

    # Database
    MONGODB_URL: str = "mongodb://localhost:27017/famai"
    MONGODB_DB_NAME: str = "famai"

    # Redis
    REDIS_URL: str = "redis://localhost:6379/0"

    # WhatsApp (Evolution API)
    EVOLUTION_API_URL: str = "http://localhost:8080"
    EVOLUTION_API_KEY: str = ""

    # AI (OpenAI)
    OPENAI_API_KEY: str = ""
    OPENAI_MODEL: str = "gpt-4o"
    OPENAI_MAX_TOKENS: int = 2000

    # Zvonok (Voice Calls)
    ZVONOK_API_KEY: str = ""
    ZVONOK_CAMPAIGN_ID: str = ""
    ZVONOK_API_URL: str = "https://zvonok.com/manager/cabapi_external/api/v1"

    # Google Calendar
    GOOGLE_CLIENT_ID: str = ""
    GOOGLE_CLIENT_SECRET: str = ""
    GOOGLE_REDIRECT_URI: str = ""

    # Logging
    LOG_LEVEL: str = "INFO"

    # Workers
    ENABLE_SCHEDULER: bool = False


@lru_cache
def get_settings() -> Settings:
    """Get cached settings instance."""
    return Settings()


settings = get_settings()
