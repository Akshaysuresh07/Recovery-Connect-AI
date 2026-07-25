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
    gemini_model: str = Field(default="gemini-flash-lite-latest", alias="GEMINI_MODEL")
    gemini_fallback_models: str = Field(
        default="gemini-flash-lite-latest,gemini-2.0-flash-lite,gemini-2.0-flash,gemini-flash-latest",
        alias="GEMINI_FALLBACK_MODELS",
    )
    gemini_timeout_seconds: int = Field(default=10)

    # ---- Database ----
    database_url: str = Field(
        default="postgresql://postgres:asdfghjkl1234567789878786t@db.jywxmfvqnlkdaxkwgqgb.supabase.co:5432/postgres",
        alias="DATABASE_URL",
    )

    # ---- CORS ----
    cors_origins: str = Field(
        default="http://localhost:3000,http://localhost:5173,http://localhost:8081,http://localhost:19006",
        alias="CORS_ORIGINS",
    )

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",")]

    model_config = {
        "env_file": [".env", "../../.env"],
        "env_file_encoding": "utf-8",
        "extra": "ignore",
    }


settings = Settings()
