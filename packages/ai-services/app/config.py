# ===========================================
# RecoveryConnect AI — Configuration
# ===========================================
# Pydantic BaseSettings for environment-driven config.

from pydantic_settings import BaseSettings
from pydantic import Field


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    # ---- Service ----
    ai_service_port: int = Field(default=8000, alias="AI_SERVICE_PORT")
    debug: bool = Field(default=False)

    # ---- Gemini AI ----
    gemini_api_key: str = Field(default="", alias="GEMINI_API_KEY")
    gemini_model: str = Field(default="gemini-1.5-flash")
    gemini_timeout_seconds: int = Field(default=5)

    # ---- Database ----
    database_url: str = Field(
        default="postgresql://recovery_user:recovery_pass_dev@localhost:5432/recovery_connect",
        alias="DATABASE_URL",
    )

    # ---- CORS ----
    cors_origins: str = Field(
        default="http://localhost:3000,http://localhost:19006",
        alias="CORS_ORIGINS",
    )

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",")]

    model_config = {"env_file": "../../.env", "extra": "ignore"}


settings = Settings()
