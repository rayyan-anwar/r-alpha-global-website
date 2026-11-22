from cryptography.fernet import Fernet, InvalidToken
from datetime import datetime, timezone
import hashlib
import secrets
import pyotp
from app.core.config import settings

def _fernet() -> Fernet:
    return Fernet(settings.mfa_encryption_key.encode())

def encrypt_totp_secret(secret: str) -> str:
    return _fernet().encrypt(secret.encode()).decode()

def decrypt_totp_secret(value: str) -> str:
    try:
        return _fernet().decrypt(value.encode()).decode()
    except (InvalidToken, ValueError) as exc:
        raise ValueError("MFA secret cannot be decrypted with the configured key") from exc

def new_totp_secret() -> str:
    return pyotp.random_base32()

def provisioning_uri(secret: str, email: str) -> str:
    return pyotp.TOTP(secret).provisioning_uri(name=email, issuer_name="R-Alpha Admin")

def matching_totp_counter(secret: str, code: str, now: datetime | None = None) -> int | None:
    if not code or len(code) != 6 or not code.isdigit():
        return None
    current = now or datetime.now(timezone.utc)
    totp = pyotp.TOTP(secret)
    counter = totp.timecode(current)
    for candidate in (counter, counter - 1, counter + 1):
        if candidate >= 0 and secrets.compare_digest(totp.generate_otp(candidate), code):
            return candidate
    return None

def verify_totp(secret: str, code: str) -> bool:
    return matching_totp_counter(secret, code) is not None

def create_recovery_codes(count: int = 8) -> tuple[list[str], list[str]]:
    codes = [secrets.token_hex(10).upper() for _ in range(count)]
    hashes = [hashlib.sha256(code.encode()).hexdigest() for code in codes]
    return codes, hashes

def consume_recovery_code(code: str, stored_hashes: list[str]) -> list[str] | None:
    digest = hashlib.sha256(code.strip().upper().encode()).hexdigest()
    for index, value in enumerate(stored_hashes):
        if secrets.compare_digest(digest, value):
            return stored_hashes[:index] + stored_hashes[index + 1:]
    return None
