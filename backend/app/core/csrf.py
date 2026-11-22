import hashlib
import hmac
import secrets

from app.core.config import settings


def create_csrf_token() -> str:
    nonce = secrets.token_urlsafe(32)
    signature = hmac.new(
        settings.jwt_secret_key.encode(), nonce.encode(), hashlib.sha256
    ).hexdigest()
    return f"{nonce}.{signature}"


def verify_csrf_token(token: str | None) -> bool:
    if not token or "." not in token:
        return False
    nonce, supplied = token.rsplit(".", 1)
    expected = hmac.new(
        settings.jwt_secret_key.encode(), nonce.encode(), hashlib.sha256
    ).hexdigest()
    return bool(nonce) and hmac.compare_digest(supplied, expected)
