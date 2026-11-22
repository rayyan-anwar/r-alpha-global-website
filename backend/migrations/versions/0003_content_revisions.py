"""Add editorial content revisions."""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision = "0003_content_revisions"
down_revision = "0007_mfa_replay_guard"
branch_labels = None
depends_on = None

def upgrade() -> None:
    op.create_table(
        "content_revisions",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("content_entry_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("content_entries.id", ondelete="CASCADE"), nullable=False),
        sa.Column("actor_user_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("users.id", ondelete="SET NULL"), nullable=True),
        sa.Column("action", sa.String(40), nullable=False, server_default="snapshot"),
        sa.Column("snapshot", postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_content_revisions_content_entry_id", "content_revisions", ["content_entry_id"])
    op.create_index("ix_content_revisions_created_at", "content_revisions", ["created_at"])

def downgrade() -> None:
    op.drop_index("ix_content_revisions_created_at", table_name="content_revisions")
    op.drop_index("ix_content_revisions_content_entry_id", table_name="content_revisions")
    op.drop_table("content_revisions")
