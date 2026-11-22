import pytest
from pydantic import ValidationError
from app.api.routes.admin_sections import SectionOrder

def test_section_order_requires_at_least_one_id():
    with pytest.raises(ValidationError):
        SectionOrder(section_ids=[])

def test_section_order_rejects_more_than_one_hundred_ids():
    with pytest.raises(ValidationError):
        SectionOrder(section_ids=[f"section-{i}" for i in range(101)])

def test_section_order_accepts_ids_in_requested_order():
    payload = SectionOrder(section_ids=["section-c", "section-a", "section-b"])
    assert payload.section_ids == ["section-c", "section-a", "section-b"]
