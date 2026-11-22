from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.dependencies import require_roles
from app.db.session import get_db
from app.models.identity import AuditLog, Role, User

router = APIRouter(prefix="/admin/users", tags=["admin users"])


class UserAccessUpdate(BaseModel):
    is_active: bool


class UserRoleUpdate(BaseModel):
    role_name: str


@router.get("")
def list_admin_users(
    actor: User = Depends(require_roles("super_admin", "website_admin")),
    db: Session = Depends(get_db),
) -> list[dict]:
    users = db.scalars(select(User).order_by(User.created_at.desc())).all()
    roles = {str(role.id): role.name for role in db.scalars(select(Role)).all()}
    return [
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
    ]


@router.patch("/{user_id}/access")
def update_user_access(
    user_id: str,
    payload: UserAccessUpdate,
    actor: User = Depends(require_roles("super_admin")),
    db: Session = Depends(get_db),
) -> dict:
    target = db.get(User, user_id)
    if target is None:
        raise HTTPException(status_code=404, detail="User not found")
    if target.id == actor.id and not payload.is_active:
        raise HTTPException(status_code=400, detail="You cannot deactivate your own account")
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
    target = db.get(User, user_id)
    if target is None:
        raise HTTPException(status_code=404, detail="User not found")
    role = db.scalar(select(Role).where(Role.name == payload.role_name))
    if role is None:
        raise HTTPException(status_code=422, detail="Unknown role")
    previous_role = db.get(Role, target.role_id) if target.role_id else None
    if target.id == actor.id and role.name != "super_admin":
        raise HTTPException(status_code=400, detail="You cannot remove your own super-admin role")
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
