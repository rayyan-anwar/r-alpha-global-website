import pytest
from pydantic import ValidationError
from app.schemas.contact import ContactCreate

def test_contact_schema_normalizes_email_and_text():
    payload = ContactCreate(name=" Rayyan ", email="RAYYAN@example.com", topic=" General ", message=" This is a valid inquiry. ")
    assert payload.name == "Rayyan"
    assert payload.email == "rayyan@example.com"
    assert payload.topic == "General"

def test_contact_schema_rejects_invalid_email():
    with pytest.raises(ValidationError):
        ContactCreate(name="Rayyan", email="not-an-email", topic="General", message="This is a valid inquiry.")

def test_contact_schema_rejects_short_message():
    with pytest.raises(ValidationError):
        ContactCreate(name="Rayyan", email="rayyan@example.com", topic="General", message="short")


def test_contact_honeypot_is_optional_and_excluded_from_public_schema():
    payload = ContactCreate(name="Rayyan", email="rayyan@example.com", topic="General", message="This is a valid inquiry.")
    assert payload.website == ""
    spam = ContactCreate(name="Rayyan", email="rayyan@example.com", topic="General", message="This is a valid inquiry.", website="https://spam.example")
    assert spam.website == "https://spam.example"
    assert "website" not in spam.model_dump()
