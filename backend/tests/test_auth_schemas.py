import pytest
from pydantic import ValidationError
from app.schemas.auth import LoginRequest

def test_login_email_is_normalized():
    data = LoginRequest(email=" ADMIN@EXAMPLE.COM ", password="a-long-enough-password")
    assert data.email == "admin@example.com"

def test_login_rejects_short_password():
    with pytest.raises(ValidationError):
        LoginRequest(email="admin@example.com", password="short")
