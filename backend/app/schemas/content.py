from typing import Literal
from pydantic import AnyHttpUrl, BaseModel, ConfigDict, Field, TypeAdapter, field_validator, model_validator

ContentType = Literal["news", "pulse_story", "community_game", "announcement", "research_update", "press_release", "careers", "technology_news"]


class ContentCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    slug: str = Field(min_length=2, max_length=180, pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
    title: str = Field(min_length=2, max_length=240)
    summary: str = Field(default="", max_length=1000)
    body: str = Field(default="", max_length=30000)
    content_type: ContentType = "news"
    source_url: str | None = Field(default=None, max_length=2048)

    @field_validator("source_url")
    @classmethod
    def validate_source_url(cls, value: str | None) -> str | None:
        return str(TypeAdapter(AnyHttpUrl).validate_python(value)) if value else None

    @model_validator(mode="after")
    def require_source_for_linked_content(self):
        if self.content_type in ("technology_news", "community_game") and not self.source_url:
            raise ValueError("This content type requires an original HTTP source URL")
        return self

    @field_validator("title", "summary", "body")
    @classmethod
    def trim_text(cls, value: str) -> str:
        return value.strip()


class ContentUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    title: str | None = Field(default=None, min_length=2, max_length=240)
    summary: str | None = Field(default=None, max_length=1000)
    body: str | None = Field(default=None, max_length=30000)
    content_type: ContentType | None = None
    source_url: str | None = None

    @field_validator("source_url")
    @classmethod
    def validate_source_url(cls, value: str | None) -> str | None:
        return str(TypeAdapter(AnyHttpUrl).validate_python(value)) if value else None

    @model_validator(mode="after")
    def require_source_for_linked_content(self):
        if self.content_type in ("technology_news", "community_game") and not self.source_url:
            raise ValueError("This content type requires an original HTTP source URL")
        return self

    @model_validator(mode="after")
    def reject_explicit_nulls(self):
        if any(getattr(self, field) is None for field in self.model_fields_set):
            raise ValueError("Content fields cannot be set to null")
        return self
