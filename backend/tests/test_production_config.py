import pytest
from pydantic import ValidationError
from app.core.config import Settings

def test_production_rejects_default_jwt_secret(monkeypatch):
    monkeypatch.setenv("APP_ENV", "production")
    with pytest.raises(ValidationError):
        Settings(jwt_secret_key="local-development-only-change-before-deploy-000000000000")

def test_production_rejects_wildcard_cors(monkeypatch):
    monkeypatch.setenv("APP_ENV", "production")
    with pytest.raises(ValidationError):
        Settings(jwt_secret_key="a-unique-secret-key-with-at-least-32-characters", allowed_origins=["*"])

def test_production_rejects_default_mfa_encryption_key(monkeypatch):
    monkeypatch.setenv("APP_ENV", "production")
    with pytest.raises(ValidationError):
        Settings(
            jwt_secret_key="a-unique-secret-key-with-at-least-32-characters",
            mfa_encryption_key="MDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDA=",
        )

def test_production_accepts_unique_fernet_key(monkeypatch):
    from cryptography.fernet import Fernet
    monkeypatch.setenv("APP_ENV", "production")
    settings = Settings(
        jwt_secret_key="a-unique-secret-key-with-at-least-32-characters",
        mfa_encryption_key=Fernet.generate_key().decode(),
        allowed_origins=["https://www.example.com"],
        session_cookie_secure=True,
    )
    assert settings.mfa_encryption_key != ""

def test_production_rejects_malformed_mfa_key(monkeypatch):
    monkeypatch.setenv("APP_ENV", "production")
    with pytest.raises(ValidationError):
        Settings(
            jwt_secret_key="a-unique-secret-key-with-at-least-32-characters",
            mfa_encryption_key="not-a-fernet-key",
        )

def test_production_rejects_insecure_session_cookie(monkeypatch):
    from cryptography.fernet import Fernet
    monkeypatch.setenv("APP_ENV", "production")
    with pytest.raises(ValidationError):
        Settings(
            jwt_secret_key="a-unique-secret-key-with-at-least-32-characters",
            mfa_encryption_key=Fernet.generate_key().decode(),
            allowed_origins=["https://www.example.com"],
            session_cookie_secure=False,
        )
