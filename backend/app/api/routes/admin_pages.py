from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from app.api.dependencies import require_roles
from app.db.session import get_db
from app.models.content import Page
from app.models.identity import User, AuditLog
from app.schemas.admin import PageCreate, PageUpdate
from app.models.revision import PageRevision
from app.services.revisions import capture_page_revision

router = APIRouter(prefix="/admin/pages", tags=["admin pages"])
EDIT_ROLES = ("super_admin", "website_admin", "content_editor")

@router.get("")
def list_pages(user: User = Depends(require_roles("super_admin", "website_admin", "content_editor", "analyst")), db: Session = Depends(get_db)) -> list[dict]:
    pages = db.scalars(select(Page).order_by(Page.updated_at.desc())).all()
    return [{"id": str(p.id), "slug": p.slug, "title": p.title, "description": p.description, "status": p.status} for p in pages]

@router.post("", status_code=status.HTTP_201_CREATED)
def create_page(payload: PageCreate, user: User = Depends(require_roles(*EDIT_ROLES)), db: Session = Depends(get_db)) -> dict:
    page = Page(slug=payload.slug, title=payload.title, description=payload.description, status="draft")
    db.add(page)
    try:
        db.flush()
        db.add(AuditLog(actor_user_id=user.id, action="page.create", resource_type="page", resource_id=str(page.id), details={"slug": page.slug}))
        db.commit()
        db.refresh(page)
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="A page with this slug already exists")
    return {"id": str(page.id), "slug": page.slug, "title": page.title, "status": page.status}

@router.patch("/{page_id}")
def update_page(page_id: UUID, payload: PageUpdate, user: User = Depends(require_roles(*EDIT_ROLES)), db: Session = Depends(get_db)) -> dict:
    page = db.get(Page, page_id)
    if page is None:
        raise HTTPException(status_code=404, detail="Page not found")
    changes = payload.model_dump(exclude_unset=True)
    if changes:
        capture_page_revision(db, page, user, "before_update")
    for key, value in changes.items():
        setattr(page, key, value)
    db.add(AuditLog(actor_user_id=user.id, action="page.update", resource_type="page", resource_id=str(page.id), details={"fields": sorted(changes)}))
    db.commit()
    db.refresh(page)
    return {"id": str(page.id), "slug": page.slug, "title": page.title, "status": page.status}

@router.get("/{page_id}")
def get_page(page_id: UUID, user: User = Depends(require_roles("super_admin", "website_admin", "content_editor", "analyst")), db: Session = Depends(get_db)) -> dict:
    page = db.get(Page, page_id)
    if page is None:
        raise HTTPException(status_code=404, detail="Page not found")
    return {
        "id": str(page.id), "slug": page.slug, "title": page.title,
        "description": page.description, "status": page.status,
        "sections": [
            {"id": str(section.id), "section_type": section.section_type,
             "heading": section.heading, "body": section.body,
             "position": section.position, "is_visible": section.is_visible}
            for section in page.sections
        ],
    }

@router.post("/{page_id}/publish")
def publish_page(page_id: UUID, user: User = Depends(require_roles("super_admin", "website_admin")), db: Session = Depends(get_db)) -> dict:
    page = db.get(Page, page_id)
    if page is None:
        raise HTTPException(status_code=404, detail="Page not found")
    capture_page_revision(db, page, user, "before_publish")
    page.status = "published"
    db.add(AuditLog(actor_user_id=user.id, action="page.publish", resource_type="page", resource_id=str(page.id), details={}))
    db.commit()
    return {"id": str(page.id), "status": page.status}

@router.post("/{page_id}/archive")
def archive_page(page_id: UUID, user: User = Depends(require_roles("super_admin", "website_admin")), db: Session = Depends(get_db)) -> dict:
    page = db.get(Page, page_id)
    if page is None:
        raise HTTPException(status_code=404, detail="Page not found")
    capture_page_revision(db, page, user, "before_archive")
    page.status = "archived"
    db.add(AuditLog(actor_user_id=user.id, action="page.archive", resource_type="page", resource_id=str(page.id), details={}))
    db.commit()
    return {"id": str(page.id), "status": page.status}

@router.get("/{page_id}/revisions")
def list_page_revisions(
    page_id: UUID,
    limit: int = Query(default=50, ge=1, le=100),
    user: User = Depends(require_roles("super_admin", "website_admin", "content_editor", "analyst")),
    db: Session = Depends(get_db),
) -> list[dict]:
    page = db.get(Page, page_id)
    if page is None:
        raise HTTPException(status_code=404, detail="Page not found")
    rows = db.scalars(select(PageRevision).where(PageRevision.page_id == page.id).order_by(PageRevision.created_at.desc()).limit(limit)).all()
    return [
        {"id": str(row.id), "action": row.action, "actor_user_id": str(row.actor_user_id) if row.actor_user_id else None, "created_at": row.created_at.isoformat()}
        for row in rows
    ]

@router.post("/{page_id}/revisions/{revision_id}/restore")
def restore_page_revision(
    page_id: UUID,
    revision_id: UUID,
    user: User = Depends(require_roles("super_admin", "website_admin")),
    db: Session = Depends(get_db),
) -> dict:
    page = db.get(Page, page_id)
    if page is None:
        raise HTTPException(status_code=404, detail="Page not found")
    revision = db.get(PageRevision, revision_id)
    if revision is None or revision.page_id != page.id:
        raise HTTPException(status_code=404, detail="Revision not found")
    capture_page_revision(db, page, user, "before_restore")
    snapshot = revision.snapshot
    page.slug = snapshot["slug"]
    page.title = snapshot["title"]
    page.description = snapshot.get("description", "")
    page.status = snapshot.get("status", "draft")
    page.sections.clear()
    from app.models.content import PageSection
    for item in snapshot.get("sections", []):
        page.sections.append(PageSection(
            section_type=item["section_type"],
            heading=item.get("heading", ""),
            body=item.get("body", ""),
            position=item.get("position", 0),
            is_visible=item.get("is_visible", True),
        ))
    db.add(AuditLog(actor_user_id=user.id, action="page.revision.restore", resource_type="page", resource_id=str(page.id), details={"revision_id": str(revision.id)}))
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="Restored page slug conflicts with an existing page")
    db.refresh(page)
    return {"id": str(page.id), "slug": page.slug, "title": page.title, "status": page.status, "restored_revision_id": str(revision.id)}
