from pydantic import BaseModel, ConfigDict, Field


class MediaMetadataUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    alt_text: str | None = Field(default=None, max_length=500)
    caption: str | None = Field(default=None, max_length=1000)

    def validated_changes(self) -> dict:
        changes = self.model_dump(exclude_unset=True)
        if not changes or any(value is None for value in changes.values()):
            raise ValueError("Provide at least one non-null metadata field")
        return {key: value.strip() for key, value in changes.items()}
