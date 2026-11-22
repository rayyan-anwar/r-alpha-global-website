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



def test_editorial_snapshot_preserves_content_and_status():
    from app.api.routes.admin_content import snapshot
    from datetime import datetime, timezone
    entry = SimpleNamespace(
        slug="research-update", title="Research Update", summary="Brief",
        body="Full content", content_type="research_update", status="published",
        published_at=datetime(2026, 11, 22, 12, 0, tzinfo=timezone.utc),
    )
    data = snapshot(entry)
    assert data["slug"] == "research-update"
    assert data["title"] == "Research Update"
    assert data["summary"] == "Brief"
    assert data["body"] == "Full content"
    assert data["content_type"] == "research_update"
    assert data["status"] == "published"
    assert data["published_at"].endswith("+00:00")


def test_editorial_snapshot_handles_unpublished_entry():
    from app.api.routes.admin_content import snapshot
    entry = SimpleNamespace(
        slug="draft", title="Draft", summary="", body="",
        content_type="news", status="draft", published_at=None,
    )
    data = snapshot(entry)
    assert data["status"] == "draft"
    assert data["published_at"] is None
