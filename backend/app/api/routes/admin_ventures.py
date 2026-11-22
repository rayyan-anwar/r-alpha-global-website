from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from app.api.dependencies import require_roles
from app.db.session import get_db
from app.models.identity import User, AuditLog
from app.models.venture import Venture
from app.schemas.admin import VentureCreate, VentureUpdate

router = APIRouter(prefix="/admin/ventures", tags=["admin ventures"])
EDIT_ROLES = ("super_admin", "website_admin", "product_admin")

@router.get("")
def list_admin_ventures(user: User = Depends(require_roles("super_admin", "website_admin", "product_admin", "content_editor", "analyst")), db: Session = Depends(get_db)) -> list[dict]:
    rows = db.scalars(select(Venture).order_by(Venture.name)).all()
    return [{"id": str(x.id), "slug": x.slug, "name": x.name, "summary": x.summary, "category": x.category, "stage": x.stage, "website_url": x.website_url} for x in rows]

@router.post("", status_code=status.HTTP_201_CREATED)
def create_venture(payload: VentureCreate, user: User = Depends(require_roles(*EDIT_ROLES)), db: Session = Depends(get_db)) -> dict:
    venture = Venture(**payload.model_dump())
    db.add(venture)
    try:
        db.flush()
        db.add(AuditLog(actor_user_id=user.id, action="venture.create", resource_type="venture", resource_id=str(venture.id), details={"slug": venture.slug}))
        db.commit()
        db.refresh(venture)
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="A venture with this slug already exists")
    return {"id": str(venture.id), "slug": venture.slug, "name": venture.name, "stage": venture.stage}

@router.patch("/{venture_id}")
def update_venture(venture_id: str, payload: VentureUpdate, user: User = Depends(require_roles(*EDIT_ROLES)), db: Session = Depends(get_db)) -> dict:
    venture = db.get(Venture, venture_id)
    if venture is None:
        raise HTTPException(status_code=404, detail="Venture not found")
    changes = payload.model_dump(exclude_unset=True)
    for key, value in changes.items():
        setattr(venture, key, value)
    db.add(AuditLog(actor_user_id=user.id, action="venture.update", resource_type="venture", resource_id=str(venture.id), details={"fields": sorted(changes)}))
    db.commit()
    db.refresh(venture)
    return {"id": str(venture.id), "slug": venture.slug, "name": venture.name, "stage": venture.stage}
