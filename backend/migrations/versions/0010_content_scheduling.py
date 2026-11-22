"""Add scheduled publication timestamps to editorial content."""
from alembic import op
import sqlalchemy as sa

revision = "0010_content_scheduling"
down_revision = "0009_merge_content_media_heads"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("content_entries", sa.Column("scheduled_at", sa.DateTime(timezone=True), nullable=True))
    op.create_index("ix_content_entries_scheduled_at", "content_entries", ["scheduled_at"])


def downgrade() -> None:
    op.drop_index("ix_content_entries_scheduled_at", table_name="content_entries")
    op.drop_column("content_entries", "scheduled_at")
