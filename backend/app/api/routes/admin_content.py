from datetime import datetime, timezone
from uuid import UUID
from pydantic import BaseModel, Field
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from app.api.dependencies import require_roles
from app.db.session import get_db
from app.models.editorial import ContentEntry, ContentRevision
from app.models.identity import AuditLog, User
from app.schemas.content import ContentCreate, ContentUpdate

router = APIRouter(prefix="/admin/content", tags=["admin editorial content"])
EDIT_ROLES = ("super_admin", "website_admin", "content_editor")
PUBLISH_ROLES = ("super_admin", "website_admin")


class SchedulePayload(BaseModel):
    scheduled_at: datetime = Field(description="Future publication time; timezone is required")


def snapshot(entry: ContentEntry) -> dict:
    return {
        "slug": entry.slug, "title": entry.title, "summary": entry.summary,
        "body": entry.body, "content_type": entry.content_type, "source_url": getattr(entry, "source_url", None),
        "status": entry.status, "published_at": entry.published_at.isoformat() if entry.published_at else None,
        "scheduled_at": entry.scheduled_at.isoformat() if getattr(entry, "scheduled_at", None) else None,
    }


def capture_revision(db: Session, entry: ContentEntry, user: User, action: str) -> ContentRevision:
    row = ContentRevision(content_entry_id=entry.id, actor_user_id=user.id, action=action, snapshot=snapshot(entry))
    db.add(row)
    db.flush()
    return row


def serialize(entry: ContentEntry) -> dict:
    return {
        "id": str(entry.id), "slug": entry.slug, "title": entry.title,
        "summary": entry.summary, "body": entry.body,
        "content_type": entry.content_type, "source_url": getattr(entry, "source_url", None), "status": entry.status,
        "published_at": entry.published_at.isoformat() if entry.published_at else None,
        "scheduled_at": entry.scheduled_at.isoformat() if entry.scheduled_at else None,
        "created_at": entry.created_at.isoformat(), "updated_at": entry.updated_at.isoformat(),
    }


@router.get("")
def list_content(user: User = Depends(require_roles("super_admin", "website_admin", "content_editor", "analyst")), db: Session = Depends(get_db)) -> list[dict]:
    rows = db.scalars(select(ContentEntry).order_by(ContentEntry.updated_at.desc())).all()
    return [serialize(row) for row in rows]


@router.post("", status_code=status.HTTP_201_CREATED)
def create_content(payload: ContentCreate, user: User = Depends(require_roles(*EDIT_ROLES)), db: Session = Depends(get_db)) -> dict:
    entry = ContentEntry(author_user_id=user.id, **payload.model_dump(), status="draft")
    db.add(entry)
    try:
        db.flush()
        db.add(AuditLog(actor_user_id=user.id, action="content.create", resource_type="content_entry", resource_id=str(entry.id), details={"slug": entry.slug, "content_type": entry.content_type}))
        db.commit()
        db.refresh(entry)
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="An entry with this slug already exists")
    return serialize(entry)


@router.patch("/{entry_id}")
def update_content(entry_id: str, payload: ContentUpdate, user: User = Depends(require_roles(*EDIT_ROLES)), db: Session = Depends(get_db)) -> dict:
    entry = db.get(ContentEntry, UUID(entry_id))
    if entry is None:
        raise HTTPException(status_code=404, detail="Content entry not found")
    changes = payload.model_dump(exclude_unset=True)
    if changes:
        capture_revision(db, entry, user, "before_update")
    for key, value in changes.items():
        setattr(entry, key, value)
    db.add(AuditLog(actor_user_id=user.id, action="content.update", resource_type="content_entry", resource_id=str(entry.id), details={"fields": sorted(changes)}))
    db.commit()
    db.refresh(entry)
    return serialize(entry)


@router.post("/{entry_id}/schedule")
def schedule_content(entry_id: str, payload: SchedulePayload, user: User = Depends(require_roles(*PUBLISH_ROLES)), db: Session = Depends(get_db)) -> dict:
    entry = db.get(ContentEntry, UUID(entry_id))
    if entry is None:
        raise HTTPException(status_code=404, detail="Content entry not found")
    scheduled_at = payload.scheduled_at
    if scheduled_at.tzinfo is None or scheduled_at.utcoffset() is None:
        raise HTTPException(status_code=422, detail="scheduled_at must include a timezone")
    scheduled_at = scheduled_at.astimezone(timezone.utc)
    if scheduled_at <= datetime.now(timezone.utc):
        raise HTTPException(status_code=422, detail="scheduled_at must be in the future")
    capture_revision(db, entry, user, "before_schedule")
    entry.status = "scheduled"
    entry.scheduled_at = scheduled_at
    entry.published_at = None
    db.add(AuditLog(actor_user_id=user.id, action="content.schedule", resource_type="content_entry", resource_id=str(entry.id), details={"scheduled_at": scheduled_at.isoformat()}))
    db.commit()
    db.refresh(entry)
    return serialize(entry)


@router.post("/publish-due")
def publish_due_content(user: User = Depends(require_roles("super_admin")), db: Session = Depends(get_db)) -> dict:
    now = datetime.now(timezone.utc)
    entries = db.scalars(select(ContentEntry).where(ContentEntry.status == "scheduled", ContentEntry.scheduled_at <= now).order_by(ContentEntry.scheduled_at.asc()).limit(100)).all()
    for entry in entries:
        entry.status = "published"
        entry.published_at = now
        entry.scheduled_at = None
        db.add(AuditLog(actor_user_id=user.id, action="content.publish_scheduled", resource_type="content_entry", resource_id=str(entry.id), details={}))
    db.commit()
    return {"published": len(entries), "ids": [str(entry.id) for entry in entries]}


@router.post("/{entry_id}/publish")
def publish_content(entry_id: str, user: User = Depends(require_roles(*PUBLISH_ROLES)), db: Session = Depends(get_db)) -> dict:
    entry = db.get(ContentEntry, UUID(entry_id))
    if entry is None:
        raise HTTPException(status_code=404, detail="Content entry not found")
    capture_revision(db, entry, user, "before_publish")
    entry.status = "published"
    entry.published_at = datetime.now(timezone.utc)
    entry.scheduled_at = None
    db.add(AuditLog(actor_user_id=user.id, action="content.publish", resource_type="content_entry", resource_id=str(entry.id), details={}))
    db.commit()
    db.refresh(entry)
    return serialize(entry)


@router.post("/{entry_id}/archive")
def archive_content(entry_id: str, user: User = Depends(require_roles(*PUBLISH_ROLES)), db: Session = Depends(get_db)) -> dict:
    entry = db.get(ContentEntry, UUID(entry_id))
    if entry is None:
        raise HTTPException(status_code=404, detail="Content entry not found")
    capture_revision(db, entry, user, "before_archive")
    entry.status = "archived"
    entry.scheduled_at = None
    db.add(AuditLog(actor_user_id=user.id, action="content.archive", resource_type="content_entry", resource_id=str(entry.id), details={}))
    db.commit()
    db.refresh(entry)
    return serialize(entry)


@router.get("/{entry_id}/revisions")
def list_content_revisions(
    entry_id: str,
    limit: int = Query(default=50, ge=1, le=100),
    user: User = Depends(require_roles("super_admin", "website_admin", "content_editor", "analyst")),
    db: Session = Depends(get_db),
) -> list[dict]:
    entry = db.get(ContentEntry, UUID(entry_id))
    if entry is None:
        raise HTTPException(status_code=404, detail="Content entry not found")
    rows = db.scalars(select(ContentRevision).where(ContentRevision.content_entry_id == entry.id).order_by(ContentRevision.created_at.desc()).limit(limit)).all()
    return [{"id": str(row.id), "action": row.action, "actor_user_id": str(row.actor_user_id) if row.actor_user_id else None, "created_at": row.created_at.isoformat()} for row in rows]


@router.post("/{entry_id}/revisions/{revision_id}/restore")
def restore_content_revision(
    entry_id: str,
    revision_id: str,
    user: User = Depends(require_roles(*PUBLISH_ROLES)),
    db: Session = Depends(get_db),
) -> dict:
    entry = db.get(ContentEntry, UUID(entry_id))
    if entry is None:
        raise HTTPException(status_code=404, detail="Content entry not found")
    revision = db.get(ContentRevision, UUID(revision_id))
    if revision is None or revision.content_entry_id != entry.id:
        raise HTTPException(status_code=404, detail="Revision not found")
    capture_revision(db, entry, user, "before_restore")
    data = revision.snapshot
    entry.slug = data["slug"]
    entry.title = data["title"]
    entry.summary = data.get("summary", "")
    entry.body = data.get("body", "")
    entry.content_type = data.get("content_type", "news")
    entry.source_url = data.get("source_url")
    entry.status = data.get("status", "draft")
    published_at = data.get("published_at")
    entry.published_at = datetime.fromisoformat(published_at) if published_at else None
    scheduled_at = data.get("scheduled_at")
    entry.scheduled_at = datetime.fromisoformat(scheduled_at) if scheduled_at else None
    db.add(AuditLog(actor_user_id=user.id, action="content.restore", resource_type="content_entry", resource_id=str(entry.id), details={"revision_id": str(revision.id)}))
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="Restored slug conflicts with another content entry")
    db.refresh(entry)
    return serialize(entry)
