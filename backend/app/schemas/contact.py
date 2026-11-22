from pydantic import BaseModel, Field, field_validator
import re

class ContactCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: str = Field(min_length=5, max_length=254)
    topic: str = Field(min_length=2, max_length=80)
    message: str = Field(min_length=10, max_length=3000)
    website: str = Field(default="", max_length=200, exclude=True)

    @field_validator("website")
    @classmethod
    def normalize_honeypot(cls, value: str) -> str:
        return value.strip()

    @field_validator("name", "topic", "message")
    @classmethod
    def strip_text(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("This field cannot be empty")
        return cleaned

    @field_validator("email")
    @classmethod
    def validate_email(cls, value: str) -> str:
        value = value.strip().lower()
        if not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", value):
            raise ValueError("Enter a valid email address")
        return value
