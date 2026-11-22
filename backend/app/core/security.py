from datetime import datetime, timedelta, timezone
import uuid
import jwt
from pwdlib import PasswordHash
from app.core.config import settings

_password_hash = PasswordHash.recommended()
DUMMY_PASSWORD_HASH = _password_hash.hash("not-a-real-user-password-000")

def hash_password(password: str) -> str:
    return _password_hash.hash(password)

def verify_password(password: str, password_hash: str) -> bool:
    try:
        return _password_hash.verify(password, password_hash)
    except Exception:
        return False

def create_access_token(subject: str, role: str, session_id: str | None = None) -> tuple[str, int]:
    expires = int(settings.access_token_minutes * 60)
    now = datetime.now(timezone.utc)
    payload = {
        "sub": subject,
        "role": role,
        "sid": session_id or str(uuid.uuid4()),
        "iat": now,
        "exp": now + timedelta(seconds=expires),
        "iss": "r-alpha-website",
    }
    token = jwt.encode(payload, settings.jwt_secret_key, algorithm="HS256")
    return token, expires

def decode_access_token(token: str) -> dict:
    return jwt.decode(token, settings.jwt_secret_key, algorithms=["HS256"], issuer="r-alpha-website")
