from fastapi import APIRouter, Depends, Query
from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.content import Page, PageSection
from app.models.editorial import ContentEntry

router = APIRouter(prefix="/search", tags=["public search"])


def _like_pattern(value: str) -> str:
    escaped = value.strip().replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
    return f"%{escaped}%"


@router.get("")
def search_published_content(
    q: str = Query(min_length=2, max_length=100),
    limit: int = Query(default=20, ge=1, le=50),
    db: Session = Depends(get_db),
) -> dict:
    """Search published CMS pages and editorial entries only."""
    term = q.strip()
    if len(term) < 2:
        return {"items": [], "total": 0}

    pattern = _like_pattern(term)
    visible_section_match = select(PageSection.id).where(
        PageSection.page_id == Page.id,
        PageSection.is_visible.is_(True),
        or_(
            PageSection.heading.ilike(pattern, escape="\\"),
            PageSection.body.ilike(pattern, escape="\\"),
        ),
    ).exists()

    pages = db.scalars(
        select(Page)
        .where(
            Page.status == "published",
            or_(
                Page.title.ilike(pattern, escape="\\"),
                Page.description.ilike(pattern, escape="\\"),
                visible_section_match,
            ),
        )
        .order_by(Page.updated_at.desc())
        .limit(limit)
    ).all()

    entries = db.scalars(
        select(ContentEntry)
        .where(
            ContentEntry.status == "published",
            or_(
                ContentEntry.title.ilike(pattern, escape="\\"),
                ContentEntry.summary.ilike(pattern, escape="\\"),
                ContentEntry.body.ilike(pattern, escape="\\"),
            ),
        )
        .order_by(ContentEntry.published_at.desc())
        .limit(limit)
    ).all()

    items = [
        {
            "kind": "page",
            "title": page.title,
            "summary": page.description,
            "href": f"/pages/{page.slug}",
            "published_at": page.updated_at.isoformat() if page.updated_at else None,
        }
        for page in pages
    ]
    items.extend(
        {
            "kind": "article",
            "title": entry.title,
            "summary": entry.summary or entry.body[:220],
            "href": f"/news/{entry.slug}",
            "published_at": entry.published_at.isoformat() if entry.published_at else None,
        }
        for entry in entries
    )
    items.sort(key=lambda item: item["published_at"] or "", reverse=True)
    return {"items": items[:limit], "total": len(items)}
