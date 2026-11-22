"""Add persistent login throttling."""
from alembic import op
import sqlalchemy as sa

revision = "0006_login_attempts"
down_revision = "0005_user_mfa"
branch_labels = None
depends_on = None

def upgrade() -> None:
    op.create_table(
        "login_attempts",
        sa.Column("key", sa.String(length=64), primary_key=True),
        sa.Column("window_started_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("attempts", sa.Integer(), nullable=False, server_default="0"),
    )

def downgrade() -> None:
    op.drop_table("login_attempts")
