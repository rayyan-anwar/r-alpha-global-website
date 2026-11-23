import pytest
from cryptography.fernet import Fernet

from app.core.config import Settings


def production_settings(**overrides):
    values = {
        "allowed_origins": ["https://www.example.com"],
        "jwt_secret_key": "production-test-secret-" + ("x" * 40),
        "mfa_encryption_key": Fernet.generate_key().decode(),
        "session_cookie_secure": True,
        "session_cookie_samesite": "lax",
    }
    values.update(overrides)
    return Settings(**values)


def test_production_accepts_exact_https_origin(monkeypatch):
    monkeypatch.setenv("APP_ENV", "production")
    settings = production_settings()
    assert settings.allowed_origins == ["https://www.example.com"]


@pytest.mark.parametrize(
    "origins",
    [
        [],
        ["*"],
        ["http://www.example.com"],
        ["https://www.example.com/admin"],
        ["https://user:password@example.com"],
        ["https://www.example.com?debug=1"],
        ["https://example.com:99999"],
        ["https://bad host.example"],
    ],
)
def test_production_rejects_unsafe_or_non_origin_cors_entries(monkeypatch, origins):
    monkeypatch.setenv("APP_ENV", "production")
    with pytest.raises(ValueError):
        production_settings(allowed_origins=origins)
