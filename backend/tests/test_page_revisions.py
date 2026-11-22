from types import SimpleNamespace
from app.services.revisions import build_page_snapshot

def test_page_snapshot_preserves_page_metadata_and_section_order():
    page = SimpleNamespace(
        slug="about",
        title="About R-Alpha",
        description="Corporate overview",
        status="published",
        sections=[
            SimpleNamespace(section_type="hero", heading="Our vision", body="Build responsibly", position=0, is_visible=True),
            SimpleNamespace(section_type="cta", heading="Contact", body="Get in touch", position=1, is_visible=False),
        ],
    )
    snapshot = build_page_snapshot(page)
    assert snapshot["slug"] == "about"
    assert snapshot["status"] == "published"
    assert [item["section_type"] for item in snapshot["sections"]] == ["hero", "cta"]
    assert snapshot["sections"][1]["is_visible"] is False

def test_snapshot_does_not_expose_database_ids():
    page = SimpleNamespace(
        slug="news", title="News", description="", status="draft",
        sections=[SimpleNamespace(section_type="editorial", heading="", body="Story", position=0, is_visible=True)],
    )
    snapshot = build_page_snapshot(page)
    assert "id" not in snapshot
    assert "id" not in snapshot["sections"][0]
