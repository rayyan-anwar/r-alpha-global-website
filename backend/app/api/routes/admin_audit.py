from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.api.dependencies import require_roles
from app.db.session import get_db
from app.models.identity import AuditLog, User

router = APIRouter(prefix="/admin/audit-logs", tags=["admin audit"])

@router.get("")
def list_audit_logs(
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
    user: User = Depends(require_roles("super_admin", "website_admin", "analyst")),
    db: Session = Depends(get_db),
) -> list[dict]:
    rows = db.scalars(select(AuditLog).order_by(AuditLog.created_at.desc()).offset(offset).limit(limit)).all()
    return [
        {"id": str(row.id), "actor_user_id": str(row.actor_user_id) if row.actor_user_id else None,
         "action": row.action, "resource_type": row.resource_type, "resource_id": row.resource_id,
         "details": row.details, "created_at": row.created_at.isoformat()}
        for row in rows
    ]
