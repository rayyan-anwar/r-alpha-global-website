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
