from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.editorial import ContentEntry

router = APIRouter(prefix="/content", tags=["public editorial content"])


def serialize(entry: ContentEntry) -> dict:
    return {
        "slug": entry.slug, "title": entry.title, "summary": entry.summary,
        "body": entry.body, "content_type": entry.content_type, "source_url": entry.source_url,
        "published_at": entry.published_at.isoformat() if entry.published_at else None,
    }


@router.get("")
def list_published_content(limit: int = Query(default=50, ge=1, le=100), content_type: str | None = Query(default=None, max_length=40), db: Session = Depends(get_db)) -> list[dict]:
    query = select(ContentEntry).where(ContentEntry.status == "published")
    if content_type:
        query = query.where(ContentEntry.content_type == content_type)
    rows = db.scalars(
        query
        .order_by(ContentEntry.published_at.desc()).limit(limit)
    ).all()
    return [serialize(row) for row in rows]


@router.get("/{slug}")
def get_published_content(slug: str, db: Session = Depends(get_db)) -> dict:
    entry = db.scalar(select(ContentEntry).where(ContentEntry.slug == slug, ContentEntry.status == "published"))
    if entry is None:
        raise HTTPException(status_code=404, detail="Content entry not found")
    return serialize(entry)
