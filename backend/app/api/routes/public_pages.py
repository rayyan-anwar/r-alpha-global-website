from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload
from app.db.session import get_db
from app.models.content import Page

router = APIRouter(prefix="/pages", tags=["public pages"])

@router.get("/{slug}")
def get_published_page(slug: str, db: Session = Depends(get_db)) -> dict:
    statement = select(Page).options(selectinload(Page.sections)).where(Page.slug == slug, Page.status == "published")
    page = db.scalar(statement)
    if page is None:
        raise HTTPException(status_code=404, detail="Published page not found")
    return {
        "slug": page.slug,
        "title": page.title,
        "description": page.description,
        "sections": [
            {"type": section.section_type, "heading": section.heading, "body": section.body, "position": section.position}
            for section in page.sections if section.is_visible
        ],
        "updated_at": page.updated_at.isoformat(),
    }
