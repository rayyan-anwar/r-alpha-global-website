from app.schemas.venture import VenturePublic

def test_public_venture_schema_exposes_lifecycle_stage():
    venture = VenturePublic(
        slug="aivora",
        name="AIVora",
        summary="AI workspace",
        category="artificial-intelligence",
        stage="in_development",
        website_url=None,
    )
    assert venture.slug == "aivora"
    assert venture.stage == "in_development"
