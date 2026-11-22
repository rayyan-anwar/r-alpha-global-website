from pydantic import BaseModel, ConfigDict

class VenturePublic(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    slug: str
    name: str
    summary: str
    category: str
    stage: str
    website_url: str | None = None
