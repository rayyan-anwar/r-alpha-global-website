from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.contact import ContactInquiry
from app.schemas.contact import ContactCreate
from app.services.contact_notifications import send_contact_notification

router = APIRouter(prefix="/contact", tags=["contact"])


@router.post("", status_code=status.HTTP_201_CREATED)
def create_contact(payload: ContactCreate, db: Session = Depends(get_db)) -> dict[str, str]:
    if payload.website:
        return {"id": "", "status": "received", "notification_status": "skipped"}

    inquiry = ContactInquiry(
        name=payload.name,
        email=payload.email,
        topic=payload.topic,
        message=payload.message,
    )
    try:
        db.add(inquiry)
        db.commit()
        db.refresh(inquiry)
    except Exception as exc:
        db.rollback()
        raise HTTPException(
            status_code=503,
            detail="Contact service is temporarily unavailable",
        ) from exc

    notification_status = send_contact_notification(
        name=inquiry.name,
        email=inquiry.email,
        topic=inquiry.topic,
        message=inquiry.message,
    )
    return {
        "id": str(inquiry.id),
        "status": "received",
        "notification_status": notification_status,
    }
