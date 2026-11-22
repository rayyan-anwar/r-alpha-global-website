import os
from cryptography.fernet import Fernet, InvalidToken
from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import model_validator

_DEVELOPMENT_MFA_KEY = "MDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDA="

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")
    allowed_origins: list[str] = ["http://localhost:3000"]
    database_url: str = "postgresql+psycopg://postgres:postgres@localhost:5432/ralpha"
    jwt_secret_key: str = "local-development-only-change-before-deploy-000000000000"
    mfa_encryption_key: str = _DEVELOPMENT_MFA_KEY
    access_token_minutes: int = 20

    @model_validator(mode="after")
    def enforce_production_secret(self):
        if os.getenv("APP_ENV", "development").lower() == "production":
            if self.jwt_secret_key == "local-development-only-change-before-deploy-000000000000" or len(self.jwt_secret_key) < 32:
                raise ValueError("A unique JWT_SECRET_KEY of at least 32 characters is required in production")
            if "*" in self.allowed_origins:
                raise ValueError("Wildcard CORS origins are not allowed in production")
            if self.mfa_encryption_key == _DEVELOPMENT_MFA_KEY:
                raise ValueError("A unique Fernet-compatible MFA_ENCRYPTION_KEY is required in production")
            try:
                Fernet(self.mfa_encryption_key.encode())
            except (ValueError, TypeError) as exc:
                raise ValueError("MFA_ENCRYPTION_KEY must be a valid Fernet key") from exc
        return self

settings = Settings()
