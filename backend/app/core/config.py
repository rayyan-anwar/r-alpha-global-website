import os
from urllib.parse import urlsplit
from cryptography.fernet import Fernet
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
    session_cookie_secure: bool = False
    session_cookie_samesite: str = "lax"
    smtp_host: str = ""
    smtp_port: int = 587
    smtp_username: str = ""
    smtp_password: str = ""
    smtp_from_email: str = ""
    contact_notification_email: str = ""
    smtp_starttls: bool = True

    @model_validator(mode="after")
    def enforce_production_secret(self):
        if os.getenv("APP_ENV", "development").lower() == "production":
            if self.jwt_secret_key == "local-development-only-change-before-deploy-000000000000" or len(self.jwt_secret_key) < 32:
                raise ValueError("A unique JWT_SECRET_KEY of at least 32 characters is required in production")
            if "*" in self.allowed_origins:
                raise ValueError("Wildcard CORS origins are not allowed in production")
            if not self.allowed_origins:
                raise ValueError("At least one HTTPS ALLOWED_ORIGINS entry is required in production")
            for origin in self.allowed_origins:
                parsed_origin = urlsplit(origin)
                try:
                    parsed_origin.port  # Validate the port syntax and range.
                except ValueError as exc:
                    raise ValueError("Production ALLOWED_ORIGINS entries must contain a valid host and port") from exc
                if (
                    parsed_origin.scheme != "https"
                    or not parsed_origin.netloc
                    or not parsed_origin.hostname
                    or any(character.isspace() for character in origin)
                    or parsed_origin.netloc.endswith(":")
                    or parsed_origin.username is not None
                    or parsed_origin.password is not None
                    or parsed_origin.path
                    or parsed_origin.query
                    or parsed_origin.fragment
                ):
                    raise ValueError("Production ALLOWED_ORIGINS entries must be exact HTTPS origins without paths or credentials")
            if not self.session_cookie_secure:
                raise ValueError("SESSION_COOKIE_SECURE must be enabled in production")
            if self.session_cookie_samesite.lower() not in {"lax", "strict", "none"}:
                raise ValueError("SESSION_COOKIE_SAMESITE must be lax, strict or none")
            if self.session_cookie_samesite.lower() == "none" and not self.session_cookie_secure:
                raise ValueError("SameSite=None requires secure cookies")
            if self.mfa_encryption_key == _DEVELOPMENT_MFA_KEY:
                raise ValueError("A unique Fernet-compatible MFA_ENCRYPTION_KEY is required in production")
            try:
                Fernet(self.mfa_encryption_key.encode())
            except (ValueError, TypeError) as exc:
                raise ValueError("MFA_ENCRYPTION_KEY must be a valid Fernet key") from exc
        if self.session_cookie_samesite.lower() not in {"lax", "strict", "none"}:
            raise ValueError("SESSION_COOKIE_SAMESITE must be lax, strict or none")
        if self.session_cookie_samesite.lower() == "none" and not self.session_cookie_secure:
            raise ValueError("SameSite=None requires secure cookies")
        return self

settings = Settings()
