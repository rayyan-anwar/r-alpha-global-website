from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status, Response
from pydantic import BaseModel, Field, model_validator
from sqlalchemy.orm import Session
from app.api.dependencies import require_roles
from app.db.session import get_db
from app.models.content import Page, PageSection
from app.models.identity import User, AuditLog
from app.services.revisions import capture_page_revision

router = APIRouter(prefix="/admin/pages/{page_id}/sections", tags=["admin page sections"])
EDIT_ROLES = ("super_admin", "website_admin", "content_editor")

class SectionCreate(BaseModel):
    section_type: str = Field(min_length=2, max_length=80, pattern=r"^[a-z0-9_-]+$")
    heading: str = Field(default="", max_length=240)
    body: str = Field(default="", max_length=12000)
    position: int = Field(default=0, ge=0, le=500)
    is_visible: bool = True

class SectionUpdate(BaseModel):
    heading: str | None = Field(default=None, max_length=240)
    body: str | None = Field(default=None, max_length=12000)
    position: int | None = Field(default=None, ge=0, le=500)
    is_visible: bool | None = None

    @model_validator(mode="after")
    def reject_explicit_nulls(self):
        if any(getattr(self, field) is None for field in self.model_fields_set):
            raise ValueError("Section fields cannot be set to null")
        return self

@router.get("")
def list_sections(page_id: UUID, user: User = Depends(require_roles("super_admin", "website_admin", "content_editor", "analyst")), db: Session = Depends(get_db)) -> list[dict]:
    page = db.get(Page, page_id)
    if page is None:
        raise HTTPException(status_code=404, detail="Page not found")
    return [{"id": str(s.id), "section_type": s.section_type, "heading": s.heading, "body": s.body, "position": s.position, "is_visible": s.is_visible} for s in page.sections]

@router.post("", status_code=status.HTTP_201_CREATED)
def create_section(page_id: UUID, payload: SectionCreate, user: User = Depends(require_roles(*EDIT_ROLES)), db: Session = Depends(get_db)) -> dict:
    if db.get(Page, page_id) is None:
        raise HTTPException(status_code=404, detail="Page not found")
    page = db.get(Page, page_id)
    capture_page_revision(db, page, user, "before_section_create")
    section = PageSection(page_id=page_id, **payload.model_dump())
    db.add(section)
    db.flush()
    db.add(AuditLog(actor_user_id=user.id, action="page_section.create", resource_type="page_section", resource_id=str(section.id), details={"page_id": str(page_id), "section_type": section.section_type}))
    db.commit()
    db.refresh(section)
    return {"id": str(section.id), "section_type": section.section_type, "position": section.position}

@router.patch("/{section_id}")
def update_section(page_id: UUID, section_id: UUID, payload: SectionUpdate, user: User = Depends(require_roles(*EDIT_ROLES)), db: Session = Depends(get_db)) -> dict:
    section = db.get(PageSection, section_id)
    if section is None or section.page_id != page_id:
        raise HTTPException(status_code=404, detail="Section not found")
    changes = payload.model_dump(exclude_unset=True)
    if changes:
        capture_page_revision(db, db.get(Page, page_id), user, "before_section_update")
    for key, value in changes.items():
        setattr(section, key, value)
    db.add(AuditLog(actor_user_id=user.id, action="page_section.update", resource_type="page_section", resource_id=str(section.id), details={"fields": sorted(changes)}))
    db.commit()
    return {"id": str(section.id), "position": section.position, "is_visible": section.is_visible}

class SectionOrder(BaseModel):
    section_ids: list[str] = Field(min_length=1, max_length=100)

    @model_validator(mode="after")
    def require_unique_ids(self):
        if len(set(self.section_ids)) != len(self.section_ids):
            raise ValueError("Section IDs must be unique")
        return self

@router.put("/reorder")
def reorder_sections(page_id: UUID, payload: SectionOrder, user: User = Depends(require_roles(*EDIT_ROLES)), db: Session = Depends(get_db)) -> dict:
    page = db.get(Page, page_id)
    if page is None:
        raise HTTPException(status_code=404, detail="Page not found")
    sections = db.query(PageSection).filter(PageSection.page_id == page_id).all()
    existing_ids = {str(section.id) for section in sections}
    if existing_ids != set(payload.section_ids):
        raise HTTPException(status_code=422, detail="Provide every section on this page exactly once")
    capture_page_revision(db, page, user, "before_section_reorder")
    by_id = {str(section.id): section for section in sections}
    for position, section_id in enumerate(payload.section_ids):
        by_id[section_id].position = position
    db.add(AuditLog(actor_user_id=user.id, action="page_section.reorder", resource_type="page", resource_id=str(page.id), details={"section_count": len(sections)}))
    db.commit()
    return {"page_id": str(page.id), "ordered_section_ids": payload.section_ids}

@router.delete("/{section_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_section(
    page_id: UUID,
    section_id: UUID,
    user: User = Depends(require_roles(*EDIT_ROLES)),
    db: Session = Depends(get_db),
) -> Response:
    page = db.get(Page, page_id)
    if page is None:
        raise HTTPException(status_code=404, detail="Page not found")
    section = db.get(PageSection, section_id)
    if section is None or section.page_id != page_id:
        raise HTTPException(status_code=404, detail="Section not found")
    capture_page_revision(db, page, user, "before_section_delete")
    db.add(AuditLog(actor_user_id=user.id, action="page_section.delete", resource_type="page_section", resource_id=str(section.id), details={"page_id": str(page_id)}))
    db.delete(section)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
