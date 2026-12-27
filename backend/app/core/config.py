from functools import lru_cache
from typing import List
from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,
    )

    APP_NAME: str = "SwiftRoute Courier & Logistics API"
    ENVIRONMENT: str = "development"
    DEBUG: bool = True

    DATABASE_URL: str = (
        "postgresql+psycopg://postgres:postgrespassword@localhost:5432/courier_db"
    )

    JWT_SECRET_KEY: str = "dev-access-secret-change-in-production-9f8e7d6c5b4a"
    JWT_REFRESH_SECRET_KEY: str = "dev-refresh-secret-change-in-production-1a2b3c4d5e6f"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    PASSWORD_RESET_EXPIRE_MINUTES: int = 15

    CORS_ORIGINS: str = "http://localhost:5173,http://127.0.0.1:5173"
    FRONTEND_URL: str = "http://localhost:5173"

    # Optional SMTP settings
    SMTP_HOST: str = ""
    SMTP_PORT: int = 587
    SMTP_USERNAME: str = ""
    SMTP_PASSWORD: str = ""
    SMTP_FROM_EMAIL: str = "noreply@swiftroute.dev"
    SMTP_USE_TLS: bool = True

    # Strictly env-gated demo helper for university grading without SMTP
    DEMO_RETURN_RESET_LINK: bool = False

    # Seed defaults
    SEED_ADMIN_NAME: str = "SwiftRoute Admin"
    SEED_ADMIN_EMAIL: str = "admin@swiftroute.dev"
    SEED_ADMIN_PASSWORD: str = "Admin@123"
    SEED_ADMIN_PHONE: str = "+8801700000001"

    SEED_USER_NAME: str = "Arif Rahman"
    SEED_USER_EMAIL: str = "user@swiftroute.dev"
    SEED_USER_PASSWORD: str = "User@123"
    SEED_USER_PHONE: str = "+8801700000002"

    @field_validator("DATABASE_URL", mode="before")
    @classmethod
    def normalize_database_url(cls, value: str) -> str:
        if isinstance(value, str):
            url = value.strip()
            if url.startswith("postgres://"):
                return "postgresql+psycopg://" + url[len("postgres://") :]
            if url.startswith("postgresql://"):
                return "postgresql+psycopg://" + url[len("postgresql://") :]
            return url
        return value

    @property
    def cors_origins_list(self) -> List[str]:
        return [
            origin.strip().rstrip("/")
            for origin in self.CORS_ORIGINS.split(",")
            if origin.strip()
        ]


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
