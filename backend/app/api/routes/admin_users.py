from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, Query
from typing import Literal

from pydantic import BaseModel
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.api.dependencies import require_roles
from app.db.session import get_db
from app.models.identity import AuditLog, Role, User

router = APIRouter(prefix="/admin/users", tags=["admin users"])


class UserAccessUpdate(BaseModel):
    is_active: bool


class UserRoleUpdate(BaseModel):
    role_name: Literal["super_admin", "website_admin", "product_admin", "content_editor", "hr_admin", "media_admin", "analyst"]


@router.get("")
def list_admin_users(
    limit: int = Query(default=50, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    actor: User = Depends(require_roles("super_admin", "website_admin")),
    db: Session = Depends(get_db),
) -> dict:
    total = db.scalar(select(func.count(User.id))) or 0
    users = db.scalars(select(User).order_by(User.created_at.desc()).offset(offset).limit(limit)).all()
    roles = {str(role.id): role.name for role in db.scalars(select(Role)).all()}
    return {"items": [
        {
            "id": str(user.id),
            "email": user.email,
            "display_name": user.display_name,
            "role": roles.get(str(user.role_id)) if user.role_id else None,
            "is_active": user.is_active,
            "mfa_enabled": user.mfa_enabled,
            "created_at": user.created_at.isoformat(),
        }
        for user in users
    ], "total": total, "limit": limit, "offset": offset}


@router.patch("/{user_id}/access")
def update_user_access(
    user_id: str,
    payload: UserAccessUpdate,
    actor: User = Depends(require_roles("super_admin")),
    db: Session = Depends(get_db),
) -> dict:
    target = db.get(User, UUID(user_id))
    if target is None:
        raise HTTPException(status_code=404, detail="User not found")
    if target.id == actor.id and not payload.is_active:
        raise HTTPException(status_code=400, detail="You cannot deactivate your own account")
    role = db.get(Role, target.role_id) if target.role_id else None
    if not payload.is_active and role and role.name == "super_admin":
        active_super_admins = db.scalar(select(func.count(User.id)).join(Role, User.role_id == Role.id).where(Role.name == "super_admin", User.is_active.is_(True))) or 0
        if active_super_admins <= 1:
            raise HTTPException(status_code=409, detail="The last active super-admin cannot be deactivated")
    previous = target.is_active
    target.is_active = payload.is_active
    db.add(AuditLog(
        actor_user_id=actor.id,
        action="user.access_update",
        resource_type="user",
        resource_id=str(target.id),
        details={"from": previous, "to": payload.is_active},
    ))
    db.commit()
    return {"id": str(target.id), "is_active": target.is_active}


@router.patch("/{user_id}/role")
def update_user_role(
    user_id: str,
    payload: UserRoleUpdate,
    actor: User = Depends(require_roles("super_admin")),
    db: Session = Depends(get_db),
) -> dict:
    target = db.get(User, UUID(user_id))
    if target is None:
        raise HTTPException(status_code=404, detail="User not found")
    role = db.scalar(select(Role).where(Role.name == payload.role_name))
    if role is None:
        raise HTTPException(status_code=422, detail="Unknown role")
    previous_role = db.get(Role, target.role_id) if target.role_id else None
    if target.id == actor.id and role.name != "super_admin":
        raise HTTPException(status_code=400, detail="You cannot remove your own super-admin role")
    if previous_role and previous_role.name == "super_admin" and role.name != "super_admin" and target.is_active:
        active_super_admins = db.scalar(select(func.count(User.id)).join(Role, User.role_id == Role.id).where(Role.name == "super_admin", User.is_active.is_(True))) or 0
        if active_super_admins <= 1:
            raise HTTPException(status_code=409, detail="The last active super-admin cannot be demoted")
    target.role_id = role.id
    db.add(AuditLog(
        actor_user_id=actor.id,
        action="user.role_update",
        resource_type="user",
        resource_id=str(target.id),
        details={"from": previous_role.name if previous_role else None, "to": role.name},
    ))
    db.commit()
    return {"id": str(target.id), "role": role.name}
