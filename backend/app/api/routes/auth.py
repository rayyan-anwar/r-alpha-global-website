from datetime import datetime, timedelta, timezone
from uuid import uuid4, UUID
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.core.security import DUMMY_PASSWORD_HASH, create_access_token, decode_access_token, verify_password
from app.db.session import get_db
from app.models.identity import User, Role, AuditLog, AdminSession
from app.schemas.auth import LoginRequest, TokenResponse
from app.api.dependencies import get_current_user, bearer

router = APIRouter(prefix="/auth", tags=["authentication"])

@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)) -> TokenResponse:
    user = db.scalar(select(User).where(User.email == payload.email))
    stored_hash = user.password_hash if user else DUMMY_PASSWORD_HASH
    password_ok = verify_password(payload.password, stored_hash)
    if user is None or not password_ok or not user.is_active:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")
    if user.mfa_enabled:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="MFA verification is required but is not configured yet")
    role = db.get(Role, user.role_id) if user.role_id else None
    if role is None:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Account role is not configured")
    session_id = uuid4()
    token, expires = create_access_token(str(user.id), role.name, str(session_id))
    db.add(AdminSession(
        id=session_id,
        user_id=user.id,
        expires_at=datetime.now(timezone.utc) + timedelta(seconds=expires),
    ))
    db.add(AuditLog(actor_user_id=user.id, action="auth.login", resource_type="user", resource_id=str(user.id), details={}))
    db.commit()
    return TokenResponse(access_token=token, expires_in=expires)

@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(
    user: User = Depends(get_current_user),
    credentials: HTTPAuthorizationCredentials = Depends(bearer),
    db: Session = Depends(get_db),
):
    try:
        session_id = UUID(decode_access_token(credentials.credentials)["sid"])
    except Exception:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid session")
    session = db.get(AdminSession, session_id)
    if session and session.user_id == user.id and session.revoked_at is None:
        session.revoked_at = datetime.now(timezone.utc)
        db.add(AuditLog(actor_user_id=user.id, action="auth.logout", resource_type="user", resource_id=str(user.id), details={"session_id": str(session_id)}))
        db.commit()
    return None

@router.get("/me")
def me(user: User = Depends(get_current_user), db: Session = Depends(get_db)) -> dict:
    role = db.get(Role, user.role_id) if user.role_id else None
    return {"id": str(user.id), "email": user.email, "display_name": user.display_name, "role": role.name if role else None, "mfa_enabled": user.mfa_enabled}
