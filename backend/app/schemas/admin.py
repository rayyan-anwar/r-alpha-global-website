from pydantic import BaseModel, Field, HttpUrl, field_validator, model_validator
from typing import Literal

VentureStage = Literal["concept", "planning", "in_development", "internal_testing", "beta", "live", "paused", "archived"]

class VentureCreate(BaseModel):
    slug: str = Field(min_length=2, max_length=100, pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
    name: str = Field(min_length=2, max_length=180)
    summary: str = Field(default="", max_length=4000)
    category: str = Field(default="technology", max_length=80)
    stage: VentureStage = "planning"
    website_url: str | None = Field(default=None, max_length=500)

    @field_validator("name", "summary", "category")
    @classmethod
    def trim_values(cls, value: str) -> str:
        return value.strip()

class VentureUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=180)
    summary: str | None = Field(default=None, max_length=4000)
    category: str | None = Field(default=None, max_length=80)
    stage: VentureStage | None = None
    website_url: str | None = Field(default=None, max_length=500)

    @model_validator(mode="after")
    def reject_explicit_nulls(self):
        if any(getattr(self, field) is None for field in self.model_fields_set):
            raise ValueError("Venture fields cannot be set to null")
        return self

class PageCreate(BaseModel):
    slug: str = Field(min_length=2, max_length=180, pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
    title: str = Field(min_length=2, max_length=240)
    description: str = Field(default="", max_length=5000)

class PageUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=2, max_length=240)
    description: str | None = Field(default=None, max_length=5000)

    @model_validator(mode="after")
    def reject_explicit_nulls(self):
        if any(getattr(self, field) is None for field in self.model_fields_set):
            raise ValueError("Page fields cannot be set to null")
        return self
