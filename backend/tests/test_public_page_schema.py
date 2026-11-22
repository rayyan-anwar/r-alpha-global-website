from app.schemas.venture import VenturePublic

def test_public_venture_schema_exposes_lifecycle_stage():
    venture = VenturePublic(
        id="10000000-0000-4000-8000-000000000001",
        slug="aivora",
        name="AIVora",
        summary="AI workspace",
        category="artificial-intelligence",
        stage="in_development",
        website_url=None,
        updated_at="2026-11-22T10:00:00Z",
    )
    assert venture.slug == "aivora"
    assert venture.stage == "in_development"
