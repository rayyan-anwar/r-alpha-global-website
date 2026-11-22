from datetime import datetime, timezone
from uuid import UUID

from fastapi import Depends, HTTPException, Request, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.security import decode_access_token
from app.db.session import get_db
from app.models.identity import User, AdminSession

bearer = HTTPBearer(auto_error=False)


def get_current_user(
    request: Request,
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
    db: Session = Depends(get_db),
) -> User:
    unauthorized = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Authentication required",
        headers={"WWW-Authenticate": "Bearer"},
    )
    token = (
        credentials.credentials
        if credentials is not None
        else request.cookies.get("ralpha_admin_session")
    )
    if not token:
        raise unauthorized
    try:
        payload = decode_access_token(token)
        user_id = payload.get("sub")
        session_id = payload.get("sid")
        if not user_id or not session_id:
            raise unauthorized
        user = db.get(User, UUID(user_id))
        session = db.get(AdminSession, UUID(session_id))
        now = datetime.now(timezone.utc)
        expires_at = session.expires_at if session is not None else None
        if expires_at is not None and expires_at.tzinfo is None:
            expires_at = expires_at.replace(tzinfo=timezone.utc)
        if (
            user is None
            or not user.is_active
            or session is None
            or str(session.user_id) != str(user.id)
            or session.revoked_at is not None
            or expires_at <= now
        ):
            raise unauthorized
        return user
    except HTTPException:
        raise
    except Exception:
        raise unauthorized


def require_roles(*allowed_roles: str):
    def dependency(
        user: User = Depends(get_current_user),
        db: Session = Depends(get_db),
    ) -> User:
        from app.models.identity import Role

        role = db.get(Role, user.role_id) if user.role_id else None
        if role is None or role.name not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Insufficient permissions",
            )
        return user

    return dependency
