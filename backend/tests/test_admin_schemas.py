import pytest
from pydantic import ValidationError
from app.schemas.admin import VentureCreate, PageCreate
from app.api.routes.admin_sections import SectionCreate

def test_venture_slug_is_restricted_to_safe_url_segment():
    with pytest.raises(ValidationError):
        VentureCreate(slug="../unsafe", name="Example")

def test_venture_stage_must_be_from_approved_lifecycle():
    with pytest.raises(ValidationError):
        VentureCreate(slug="example", name="Example", stage="launched-ish")

def test_page_slug_and_section_type_validation():
    with pytest.raises(ValidationError):
        PageCreate(slug="Bad Slug", title="Bad")
    with pytest.raises(ValidationError):
        SectionCreate(section_type="<script>")

from app.api.routes.admin_sections import SectionOrder, SectionUpdate


def test_section_update_rejects_explicit_null_values():
    with pytest.raises(ValidationError):
        SectionUpdate(heading=None)


def test_section_order_rejects_duplicate_ids():
    with pytest.raises(ValidationError):
        SectionOrder(section_ids=["section-a", "section-a"])


def test_section_order_accepts_unique_ids():
    payload = SectionOrder(section_ids=["section-a", "section-b"])
    assert payload.section_ids == ["section-a", "section-b"]


from app.schemas.content import ContentCreate, ContentUpdate
from app.api.routes.admin_users import UserRoleUpdate
from app.api.routes.admin_contacts import InquiryStatusUpdate
from app.main import app


def test_contact_inquiry_status_is_restricted_to_workflow_values():
    assert InquiryStatusUpdate(status="reviewing").status == "reviewing"
    with pytest.raises(ValidationError):
        InquiryStatusUpdate(status="deleted")


def test_admin_contact_inquiry_routes_are_registered():
    paths = app.openapi()["paths"]
    assert "/api/admin/contact-inquiries" in paths
    assert "/api/admin/contact-inquiries/{inquiry_id}/status" in paths


from app.schemas.admin import PageUpdate, VentureUpdate
from app.api.routes.admin_users import UserAccessUpdate, UserRoleUpdate


def test_page_and_venture_updates_reject_explicit_nulls():
    with pytest.raises(ValidationError):
        PageUpdate(title=None)
    with pytest.raises(ValidationError):
        VentureUpdate(name=None)


def test_admin_user_updates_validate_access_and_role_payloads():
    assert UserAccessUpdate(is_active=False).is_active is False
    assert UserRoleUpdate(role_name="content_editor").role_name == "content_editor"
    with pytest.raises(ValidationError):
        UserAccessUpdate(is_active="sometimes")


def test_admin_user_management_routes_are_registered():
    paths = app.openapi()["paths"]
    assert "/api/admin/users" in paths
    assert "/api/admin/users/{user_id}/access" in paths
    assert "/api/admin/users/{user_id}/role" in paths


def test_user_role_update_rejects_unapproved_roles():
    with pytest.raises(ValidationError):
        UserRoleUpdate(role_name="owner")
    assert UserRoleUpdate(role_name="website_admin").role_name == "website_admin"

 
def test_editorial_content_schema_validates_slug_and_type():
    valid = ContentCreate(slug="launch-update", title="Launch update", content_type="announcement")
    assert valid.content_type == "announcement"
    pulse_story = ContentCreate(slug="pulse-ai-update", title="Pulse AI update", content_type="pulse_story")
    assert pulse_story.content_type == "pulse_story"
    with pytest.raises(ValidationError):
        ContentCreate(slug="../unsafe", title="Unsafe")
    with pytest.raises(ValidationError):
        ContentCreate(slug="valid-slug", title="Invalid type", content_type="blog")


def test_editorial_content_update_rejects_explicit_nulls():
    with pytest.raises(ValidationError):
        ContentUpdate(title=None)
    assert ContentUpdate(summary="Updated summary").summary == "Updated summary"


def test_editorial_routes_are_registered():
    paths = app.openapi()["paths"]
    assert "/api/admin/content" in paths
    assert "/api/admin/content/{entry_id}/publish" in paths
    assert "/api/content" in paths
    assert "/api/content/{slug}" in paths


def test_editorial_payloads_reject_unknown_workflow_fields():
    with pytest.raises(ValidationError):
        ContentCreate(slug="news-item", title="News item", status="published")
    with pytest.raises(ValidationError):
        ContentUpdate(status="published")
    with pytest.raises(ValidationError):
        ContentUpdate(published_at="2026-11-22T12:00:00Z")


def test_editorial_text_fields_are_trimmed_on_create():
    payload = ContentCreate(slug="news-item", title="  News item  ", summary="  Summary  ")
    assert payload.title == "News item"
    assert payload.summary == "Summary"

def test_content_revision_routes_are_registered():
    paths = app.openapi()["paths"]
    assert "/api/admin/content/{entry_id}/revisions" in paths
    assert "/api/admin/content/{entry_id}/revisions/{revision_id}/restore" in paths


def test_technical_news_requires_valid_http_source_urls():
    payload = ContentCreate(
        slug="chip-breakthrough", title="Chip breakthrough",
        content_type="technology_news", source_url="https://example.com/report",
    )
    assert payload.content_type == "technology_news"
    assert payload.source_url == "https://example.com/report"
    with pytest.raises(ValidationError):
        ContentCreate(slug="missing-source", title="Missing source", content_type="technology_news")
    with pytest.raises(ValidationError):
        ContentCreate(slug="bad-source", title="Bad source", content_type="technology_news", source_url="javascript:alert(1)")
    with pytest.raises(ValidationError):
        ContentUpdate(source_url="not-a-url")


@pytest.mark.parametrize("url", ["https://example.com", "http://example.com/path"])
def test_venture_website_url_accepts_http_and_https(url):
    payload = VentureCreate(slug="example", name="Example", website_url=url)
    assert payload.website_url == url


@pytest.mark.parametrize(
    "url",
    [
        "javascript:alert(1)",
        "ftp://example.com",
        "//example.com",
        "https://user:password@example.com",
        "https://example.com:99999",
        "https://example.com/with space",
    ],
)
def test_venture_website_url_rejects_unsafe_destinations(url):
    with pytest.raises(ValidationError):
        VentureCreate(slug="example", name="Example", website_url=url)


def test_venture_website_url_can_be_left_blank_or_cleared():
    assert VentureCreate(slug="example", name="Example", website_url="").website_url is None
    assert VentureUpdate(website_url="").website_url is None
    assert VentureUpdate(website_url=None).website_url is None

