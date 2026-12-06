from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # ---------------------------------------------------------
    # Database
    # ---------------------------------------------------------

    DATABASE_URL: str = (
        "postgresql+psycopg2://postgres:postgres@localhost:5432/consultos"
    )

    # ---------------------------------------------------------
    # AI Providers
    # ---------------------------------------------------------

    GOOGLE_API_KEY: str = ""

    OPENAI_API_KEY: str = ""

    ANTHROPIC_API_KEY: str = ""

    GEMINI_MODEL: str = "gemini-2.5-flash"

    # ---------------------------------------------------------
    # Application
    # ---------------------------------------------------------

    APP_NAME: str = "ConsultOS API"

    APP_VERSION: str = "0.1.0"

    API_PREFIX: str = "/api/v1"

    DEBUG: bool = True

    AUTO_CREATE_TABLES: bool = False

    # ---------------------------------------------------------
    # Environment
    # ---------------------------------------------------------

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()