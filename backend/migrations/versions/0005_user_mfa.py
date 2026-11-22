"""Add encrypted TOTP secrets and hashed recovery codes."""
from alembic import op
import sqlalchemy as sa

revision = "0005_user_mfa"
down_revision = "0004_merge_heads"
branch_labels = None
depends_on = None

def upgrade() -> None:
    op.add_column("users", sa.Column("mfa_secret_encrypted", sa.String(length=512), nullable=True))
    op.add_column("users", sa.Column("mfa_pending_secret_encrypted", sa.String(length=512), nullable=True))
    op.add_column("users", sa.Column("mfa_recovery_codes", sa.JSON(), nullable=False, server_default=sa.text("'[]'")))

def downgrade() -> None:
    op.drop_column("users", "mfa_recovery_codes")
    op.drop_column("users", "mfa_pending_secret_encrypted")
    op.drop_column("users", "mfa_secret_encrypted")
