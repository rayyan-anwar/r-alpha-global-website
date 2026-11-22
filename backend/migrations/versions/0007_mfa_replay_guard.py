"""Track accepted TOTP counter to prevent replay."""
from alembic import op
import sqlalchemy as sa

revision = "0007_mfa_replay_guard"
down_revision = "0006_login_attempts"
branch_labels = None
depends_on = None

def upgrade() -> None:
    op.add_column("users", sa.Column("mfa_last_counter", sa.BigInteger(), nullable=True))

def downgrade() -> None:
    op.drop_column("users", "mfa_last_counter")
