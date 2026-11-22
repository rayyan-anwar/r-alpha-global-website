"""Create the first super-admin account from environment variables.

Run from backend/: BOOTSTRAP_ADMIN_EMAIL=... BOOTSTRAP_ADMIN_PASSWORD=... BOOTSTRAP_ADMIN_NAME=... python -m scripts.bootstrap_admin
"""
import os
from sqlalchemy import select
from app.core.security import hash_password
from app.db.session import SessionLocal
from app.models.identity import Role, User

def main() -> None:
    email = os.environ.get("BOOTSTRAP_ADMIN_EMAIL", "").strip().lower()
    password = os.environ.get("BOOTSTRAP_ADMIN_PASSWORD", "")
    name = os.environ.get("BOOTSTRAP_ADMIN_NAME", "").strip()
    if not email or not name or len(password) < 16:
        raise SystemExit("Set BOOTSTRAP_ADMIN_EMAIL, BOOTSTRAP_ADMIN_NAME and a BOOTSTRAP_ADMIN_PASSWORD of at least 16 characters.")
    with SessionLocal() as db:
        if db.scalar(select(User).where(User.email == email)):
            raise SystemExit("An account with this email already exists; no changes made.")
        role = db.scalar(select(Role).where(Role.name == "super_admin"))
        if role is None:
            raise SystemExit("Run 'alembic upgrade head' first to create the role definitions.")
        user = User(email=email, password_hash=hash_password(password), display_name=name, role_id=role.id, is_active=True, mfa_enabled=False)
        db.add(user)
        db.commit()
        print("Initial administrator created. Configure MFA before public production use.")

if __name__ == "__main__":
    main()
