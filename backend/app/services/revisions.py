from sqlalchemy.orm import Session
from app.models.content import Page
from app.models.identity import User
from app.models.revision import PageRevision

def capture_page_revision(db: Session, page: Page, actor: User | None, action: str) -> PageRevision:
    snapshot = {
        "slug": page.slug,
        "title": page.title,
        "description": page.description,
        "status": page.status,
        "sections": [
            {
                "section_type": section.section_type,
                "heading": section.heading,
                "body": section.body,
                "position": section.position,
                "is_visible": section.is_visible,
            }
            for section in page.sections
        ],
    }
    revision = PageRevision(page_id=page.id, actor_user_id=actor.id if actor else None, action=action, snapshot=snapshot)
    db.add(revision)
    db.flush()
    return revision
