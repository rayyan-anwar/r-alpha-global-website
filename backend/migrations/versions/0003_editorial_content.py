"""Add editorial content entries."""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision = "0003_editorial_content"
down_revision = "0002_page_revisions"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "content_entries",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("author_user_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("users.id", ondelete="SET NULL"), nullable=True),
        sa.Column("slug", sa.String(180), nullable=False, unique=True),
        sa.Column("title", sa.String(240), nullable=False),
        sa.Column("summary", sa.String(1000), nullable=False, server_default=""),
        sa.Column("body", sa.Text(), nullable=False, server_default=""),
        sa.Column("content_type", sa.String(40), nullable=False, server_default="news"),
        sa.Column("status", sa.String(24), nullable=False, server_default="draft"),
        sa.Column("published_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_content_entries_slug", "content_entries", ["slug"])
    op.create_index("ix_content_entries_status", "content_entries", ["status"])
    op.create_index("ix_content_entries_content_type", "content_entries", ["content_type"])
    op.create_index("ix_content_entries_status_published_at", "content_entries", ["status", "published_at"])


def downgrade() -> None:
    op.drop_index("ix_content_entries_status_published_at", table_name="content_entries")
    op.drop_index("ix_content_entries_content_type", table_name="content_entries")
    op.drop_index("ix_content_entries_status", table_name="content_entries")
    op.drop_index("ix_content_entries_slug", table_name="content_entries")
    op.drop_table("content_entries")
