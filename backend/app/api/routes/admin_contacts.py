from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.api.dependencies import require_roles
from app.db.session import get_db
from app.models.contact import ContactInquiry
from app.models.identity import AuditLog, User

router = APIRouter(prefix="/admin/contact-inquiries", tags=["admin contact inquiries"])
InquiryStatus = Literal["new", "reviewing", "responded", "archived"]


class InquiryStatusUpdate(BaseModel):
    status: InquiryStatus


@router.get("")
def list_contact_inquiries(
    limit: int = Query(default=50, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    status_filter: InquiryStatus | None = Query(default=None, alias="status"),
    user: User = Depends(require_roles("super_admin", "website_admin", "analyst")),
    db: Session = Depends(get_db),
) -> dict:
    filters = [ContactInquiry.status == status_filter] if status_filter else []
    total = db.scalar(select(func.count(ContactInquiry.id)).where(*filters)) or 0
    statement = select(ContactInquiry).where(*filters).order_by(ContactInquiry.created_at.desc()).offset(offset).limit(limit)
    rows = db.scalars(statement).all()
    return {"items": [
        {
            "id": str(row.id),
            "name": row.name,
            "email": row.email,
            "topic": row.topic,
            "message": row.message,
            "status": row.status,
            "created_at": row.created_at.isoformat(),
        }
        for row in rows
    ], "total": total, "limit": limit, "offset": offset}


@router.patch("/{inquiry_id}/status")
def update_contact_inquiry_status(
    inquiry_id: str,
    payload: InquiryStatusUpdate,
    user: User = Depends(require_roles("super_admin", "website_admin")),
    db: Session = Depends(get_db),
) -> dict:
    inquiry = db.get(ContactInquiry, inquiry_id)
    if inquiry is None:
        raise HTTPException(status_code=404, detail="Contact inquiry not found")
    previous_status = inquiry.status
    inquiry.status = payload.status
    db.add(
        AuditLog(
            actor_user_id=user.id,
            action="contact_inquiry.status_update",
            resource_type="contact_inquiry",
            resource_id=str(inquiry.id),
            details={"from": previous_status, "to": payload.status},
        )
    )
    db.commit()
    return {"id": str(inquiry.id), "status": inquiry.status}
