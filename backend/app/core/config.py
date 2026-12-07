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

    GEMINI_API_KEY: str = ""

    GOOGLE_API_KEY: str = ""

    OPENAI_API_KEY: str = ""

    ANTHROPIC_API_KEY: str = ""

    GEMINI_MODEL: str = "gemini-3.5-flash-lite"

    GEMINI_FALLBACK_MODEL: str = "gemini-3.5-flash-lite"

    GEMINI_TEMPERATURE: float = 0.2

    GEMINI_MAX_OUTPUT_TOKENS: int = 8192

    AI_PROVIDER: str = "gemini"

    # ---------------------------------------------------------
    # Application
    # ---------------------------------------------------------

    APP_NAME: str = "ConsultOS API"

    APP_VERSION: str = "0.1.0"

    ENVIRONMENT: str = "development"

    API_PREFIX: str = "/api/v1"

    DEBUG: bool = False

    AUTO_CREATE_TABLES: bool = False

    CORS_ORIGINS: str = "http://localhost:3000,http://127.0.0.1:3000"

    UPLOAD_DIR: str = "uploads"

    # ---------------------------------------------------------
    # Authentication
    # ---------------------------------------------------------

    AUTH_REQUIRED: bool = False

    JWT_SECRET_KEY: str = "consultos-dev-secret-change-in-production"

    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440

    # ---------------------------------------------------------
    # Environment
    # ---------------------------------------------------------

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def active_gemini_api_key(self) -> str:
        return self.GEMINI_API_KEY or self.GOOGLE_API_KEY

    @property
    def cors_origins_list(self) -> list[str]:
        return [
            origin.strip()
            for origin in self.CORS_ORIGINS.split(",")
            if origin.strip()
        ]


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
