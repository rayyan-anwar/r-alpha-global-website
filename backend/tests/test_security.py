from app.core.security import create_access_token, decode_access_token, hash_password, verify_password

def test_password_hash_verifies_only_original_password():
    encoded = hash_password("a-strong-test-password-123")
    assert encoded != "a-strong-test-password-123"
    assert verify_password("a-strong-test-password-123", encoded)
    assert not verify_password("incorrect-password", encoded)

def test_access_token_contains_expected_identity_and_role():
    token, expires = create_access_token("user-123", "super_admin")
    payload = decode_access_token(token)
    assert payload["sub"] == "user-123"
    assert payload["role"] == "super_admin"
    assert expires == 1200
