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
