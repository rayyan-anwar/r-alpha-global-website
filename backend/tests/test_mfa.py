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
