from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, select
from sqlalchemy.orm import Session
from app.api.dependencies import require_roles
from app.db.session import get_db
from app.models.identity import AuditLog, User

router = APIRouter(prefix="/admin/audit-logs", tags=["admin audit"])

@router.get("")
def list_audit_logs(
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
    action: str | None = Query(default=None, min_length=1, max_length=120),
    resource_type: str | None = Query(default=None, min_length=1, max_length=80),
    user: User = Depends(require_roles("super_admin", "website_admin", "analyst")),
    db: Session = Depends(get_db),
) -> dict:
    filters = []
    if action:
        filters.append(AuditLog.action == action)
    if resource_type:
        filters.append(AuditLog.resource_type == resource_type)
    total = db.scalar(select(func.count(AuditLog.id)).where(*filters)) or 0
    rows = db.scalars(select(AuditLog).where(*filters).order_by(AuditLog.created_at.desc()).offset(offset).limit(limit)).all()
    return {"items": [
        {"id": str(row.id), "actor_user_id": str(row.actor_user_id) if row.actor_user_id else None,
         "action": row.action, "resource_type": row.resource_type, "resource_id": row.resource_id,
         "details": row.details, "created_at": row.created_at.isoformat()}
        for row in rows
    ], "total": total, "limit": limit, "offset": offset}
