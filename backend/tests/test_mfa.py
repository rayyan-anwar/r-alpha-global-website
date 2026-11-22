import hashlib
import pytest
from cryptography.fernet import Fernet
from app.core import mfa

def test_totp_secret_is_encrypted_and_round_trips(monkeypatch):
    monkeypatch.setattr(mfa.settings, "mfa_encryption_key", Fernet.generate_key().decode())
    encrypted = mfa.encrypt_totp_secret("JBSWY3DPEHPK3PXP")
    assert encrypted != "JBSWY3DPEHPK3PXP"
    assert mfa.decrypt_totp_secret(encrypted) == "JBSWY3DPEHPK3PXP"

def test_recovery_code_is_single_use():
    codes, hashes = mfa.create_recovery_codes(2)
    remaining = mfa.consume_recovery_code(codes[0], hashes)
    assert remaining == hashes[1:]
    assert mfa.consume_recovery_code(codes[0], remaining) is None

def test_totp_requires_six_digit_code():
    assert not mfa.verify_totp("JBSWY3DPEHPK3PXP", "123")
    assert not mfa.verify_totp("JBSWY3DPEHPK3PXP", "abcdef")

from datetime import datetime, timezone
import pyotp

def test_totp_counter_matches_current_window():
    secret = pyotp.random_base32()
    now = datetime(2026, 11, 22, 12, 0, 0, tzinfo=timezone.utc)
    code = pyotp.TOTP(secret).at(now)
    assert mfa.matching_totp_counter(secret, code, now) == pyotp.TOTP(secret).timecode(now)

def test_recovery_codes_have_high_entropy():
    codes, _ = mfa.create_recovery_codes(1)
    assert len(codes[0]) == 20
