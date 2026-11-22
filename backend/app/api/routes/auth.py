from datetime import datetime, timedelta, timezone
from uuid import uuid4, UUID
import hashlib
from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from sqlalchemy.dialects.postgresql import insert as pg_insert
from fastapi.security import HTTPAuthorizationCredentials
from sqlalchemy import select, case
from sqlalchemy.orm import Session
from app.core.security import DUMMY_PASSWORD_HASH, create_access_token, decode_access_token, verify_password
from app.core.config import settings
from app.core.csrf import create_csrf_token
from app.core.mfa import encrypt_totp_secret, decrypt_totp_secret, new_totp_secret, provisioning_uri, matching_totp_counter, create_recovery_codes, consume_recovery_code
from app.db.session import get_db
from app.models.identity import User, Role, AuditLog, AdminSession, LoginAttempt
from app.schemas.auth import LoginRequest, MfaCodeRequest
from app.api.dependencies import get_current_user, bearer

router = APIRouter(prefix="/auth", tags=["authentication"])

_LOGIN_LIMIT = 5
_LOGIN_WINDOW = timedelta(minutes=15)

def _login_keys(request: Request, email: str) -> tuple[str, str]:
    # Use the socket peer address; never trust caller-controlled forwarding headers.
    client_ip = request.client.host if request.client else "unknown"
    return (
        hashlib.sha256(f"ip|{client_ip}".encode()).hexdigest(),
        hashlib.sha256(f"account|{email}".encode()).hexdigest(),
    )

def _check_login_limit(db: Session, keys: tuple[str, str]) -> None:
    now = datetime.now(timezone.utc)
    expired = LoginAttempt.window_started_at < now - _LOGIN_WINDOW
    retry_after = 1
    blocked = False
    for key in keys:
        stmt = pg_insert(LoginAttempt).values(key=key, window_started_at=now, attempts=1)
        stmt = stmt.on_conflict_do_update(
            index_elements=[LoginAttempt.key],
            set_={
                "attempts": case((expired, 1), else_=LoginAttempt.attempts + 1),
                "window_started_at": case((expired, now), else_=LoginAttempt.window_started_at),
            },
        ).returning(LoginAttempt.attempts, LoginAttempt.window_started_at)
        row = db.execute(stmt).one()
        if row.attempts > _LOGIN_LIMIT:
            blocked = True
            retry_after = max(retry_after, int((_LOGIN_WINDOW - (now - row.window_started_at)).total_seconds()))
    db.commit()
    if blocked:
        raise HTTPException(status_code=429, detail="Too many sign-in attempts. Try again later.", headers={"Retry-After": str(retry_after)})

def _clear_login_attempts(db: Session, keys: tuple[str, str]) -> None:
    db.query(LoginAttempt).filter(LoginAttempt.key.in_(keys)).delete(synchronize_session=False)
    db.commit()

def _verify_mfa(user: User, code: str) -> bool:
    if user.mfa_secret_encrypted:
        try:
            counter = matching_totp_counter(decrypt_totp_secret(user.mfa_secret_encrypted), code)
            if counter is not None:
                if user.mfa_last_counter is not None and counter <= user.mfa_last_counter:
                    return False
                user.mfa_last_counter = counter
                return True
        except ValueError:
            return False
    remaining = consume_recovery_code(code, user.mfa_recovery_codes or [])
    if remaining is not None:
        user.mfa_recovery_codes = remaining
        return True
    return False

@router.get("/csrf")
def csrf_token(request: Request, response: Response) -> dict:
    token = request.cookies.get("ralpha_csrf")
    if not token or not __import__("app.core.csrf", fromlist=["verify_csrf_token"]).verify_csrf_token(token):
        token = create_csrf_token()
        response.set_cookie(
            key="ralpha_csrf",
            value=token,
            max_age=settings.access_token_minutes * 60,
            path="/api",
            secure=settings.session_cookie_secure,
            httponly=True,
            samesite=settings.session_cookie_samesite.lower(),
        )
    return {"csrf_token": token}

@router.post("/login")
def login(payload: LoginRequest, request: Request, response: Response, db: Session = Depends(get_db)) -> dict:
    attempt_keys = _login_keys(request, payload.email)
    _check_login_limit(db, attempt_keys)
    user = db.scalar(select(User).where(User.email == payload.email).with_for_update())
    stored_hash = user.password_hash if user else DUMMY_PASSWORD_HASH
    password_ok = verify_password(payload.password, stored_hash)
    if user is None or not password_ok or not user.is_active:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")
    if user.mfa_enabled and (not payload.mfa_code or not _verify_mfa(user, payload.mfa_code)):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="A valid authenticator or recovery code is required")
    _clear_login_attempts(db, attempt_keys)
    role = db.get(Role, user.role_id) if user.role_id else None
    if role is None:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Account role is not configured")
    session_id = uuid4()
    token, expires = create_access_token(str(user.id), role.name, str(session_id))
    db.add(AdminSession(id=session_id, user_id=user.id, expires_at=datetime.now(timezone.utc) + timedelta(seconds=expires)))
    db.add(AuditLog(actor_user_id=user.id, action="auth.login", resource_type="user", resource_id=str(user.id), details={"mfa": user.mfa_enabled}))
    db.commit()
    csrf_token = create_csrf_token()
    cookie_options = {
        "max_age": expires,
        "path": "/api",
        "secure": settings.session_cookie_secure,
        "samesite": settings.session_cookie_samesite.lower(),
    }
    response.set_cookie(
        key="ralpha_admin_session",
        value=token,
        httponly=True,
        **cookie_options,
    )
    response.set_cookie(
        key="ralpha_csrf",
        value=csrf_token,
        httponly=True,
        path="/api",
        secure=settings.session_cookie_secure,
        samesite=settings.session_cookie_samesite.lower(),
        max_age=expires,
    )
    return {"authenticated": True, "expires_in": expires, "csrf_token": csrf_token}

@router.post("/mfa/setup")
def setup_mfa(user: User = Depends(get_current_user), db: Session = Depends(get_db)) -> dict:
    if user.mfa_enabled:
        raise HTTPException(status_code=409, detail="MFA is already enabled")
    secret = new_totp_secret()
    user.mfa_pending_secret_encrypted = encrypt_totp_secret(secret)
    db.add(AuditLog(actor_user_id=user.id, action="auth.mfa_setup_started", resource_type="user", resource_id=str(user.id), details={}))
    db.commit()
    return {"secret": secret, "otpauth_uri": provisioning_uri(secret, user.email), "issuer": "R-Alpha Admin"}

@router.post("/mfa/enable")
def enable_mfa(payload: MfaCodeRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)) -> dict:
    if user.mfa_enabled or not user.mfa_pending_secret_encrypted:
        raise HTTPException(status_code=409, detail="Start MFA setup before confirming")
    secret = decrypt_totp_secret(user.mfa_pending_secret_encrypted)
    counter = matching_totp_counter(secret, payload.code)
    if counter is None:
        raise HTTPException(status_code=400, detail="Invalid authenticator code")
    codes, hashes = create_recovery_codes()
    user.mfa_secret_encrypted = user.mfa_pending_secret_encrypted
    user.mfa_last_counter = counter
    user.mfa_pending_secret_encrypted = None
    user.mfa_recovery_codes = hashes
    user.mfa_enabled = True
    db.add(AuditLog(actor_user_id=user.id, action="auth.mfa_enabled", resource_type="user", resource_id=str(user.id), details={"recovery_codes_issued": len(codes)}))
    db.commit()
    return {"enabled": True, "recovery_codes": codes, "warning": "Save these codes now. They will not be shown again."}

@router.post("/mfa/disable")
def disable_mfa(payload: MfaCodeRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)) -> dict:
    if not user.mfa_enabled or not _verify_mfa(user, payload.code):
        raise HTTPException(status_code=400, detail="Valid MFA code required")
    user.mfa_enabled = False
    user.mfa_secret_encrypted = None
    user.mfa_last_counter = None
    user.mfa_pending_secret_encrypted = None
    user.mfa_recovery_codes = []
    db.add(AuditLog(actor_user_id=user.id, action="auth.mfa_disabled", resource_type="user", resource_id=str(user.id), details={}))
    db.commit()
    return {"enabled": False}

def _request_session_token(request: Request, credentials: HTTPAuthorizationCredentials | None) -> str:
    token = credentials.credentials if credentials is not None else request.cookies.get("ralpha_admin_session")
    if not token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid session")
    return token

@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(request: Request, response: Response, user: User = Depends(get_current_user), credentials: HTTPAuthorizationCredentials | None = Depends(bearer), db: Session = Depends(get_db)):
    try:
        session_id = UUID(decode_access_token(_request_session_token(request, credentials))["sid"])
    except Exception:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid session")
    session = db.get(AdminSession, session_id)
    if session and session.user_id == user.id and session.revoked_at is None:
        session.revoked_at = datetime.now(timezone.utc)
        db.add(AuditLog(actor_user_id=user.id, action="auth.logout", resource_type="user", resource_id=str(user.id), details={"session_id": str(session_id)}))
        db.commit()
    response.delete_cookie("ralpha_admin_session", path="/api", secure=settings.session_cookie_secure, httponly=True, samesite=settings.session_cookie_samesite.lower())
    response.delete_cookie("ralpha_csrf", path="/api", secure=settings.session_cookie_secure, httponly=True, samesite=settings.session_cookie_samesite.lower())
    return None

def _current_session_id(request: Request, credentials: HTTPAuthorizationCredentials | None) -> UUID:
    try:
        return UUID(decode_access_token(_request_session_token(request, credentials))["sid"])
    except Exception:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid session")

@router.get("/sessions")
def list_sessions(request: Request, user: User = Depends(get_current_user), credentials: HTTPAuthorizationCredentials | None = Depends(bearer), db: Session = Depends(get_db)) -> dict:
    current_id = _current_session_id(request, credentials)
    rows = db.scalars(select(AdminSession).where(AdminSession.user_id == user.id).order_by(AdminSession.created_at.desc()).limit(100)).all()
    return {"items": [{"id": str(row.id), "created_at": row.created_at.isoformat(), "expires_at": row.expires_at.isoformat(), "revoked": row.revoked_at is not None, "current": row.id == current_id} for row in rows], "total": len(rows)}

@router.post("/sessions/revoke-others")
def revoke_other_sessions(request: Request, user: User = Depends(get_current_user), credentials: HTTPAuthorizationCredentials | None = Depends(bearer), db: Session = Depends(get_db)) -> dict:
    current_id = _current_session_id(request, credentials)
    now = datetime.now(timezone.utc)
    rows = db.scalars(select(AdminSession).where(AdminSession.user_id == user.id, AdminSession.id != current_id, AdminSession.revoked_at.is_(None), AdminSession.expires_at > now)).all()
    for row in rows:
        row.revoked_at = now
    db.add(AuditLog(actor_user_id=user.id, action="auth.sessions_revoke_others", resource_type="user", resource_id=str(user.id), details={"revoked_count": len(rows)}))
    db.commit()
    return {"revoked_count": len(rows)}

@router.get("/me")
def me(user: User = Depends(get_current_user), db: Session = Depends(get_db)) -> dict:
    role = db.get(Role, user.role_id) if user.role_id else None
    return {"id": str(user.id), "email": user.email, "display_name": user.display_name, "role": role.name if role else None, "mfa_enabled": user.mfa_enabled}
