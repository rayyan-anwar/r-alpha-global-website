"""Create authenticated media asset metadata."""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision = "0008_media_assets"
down_revision = "0007_mfa_replay_guard"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "media_assets",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("uploaded_by_user_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("users.id", ondelete="SET NULL"), nullable=True),
        sa.Column("original_filename", sa.String(length=255), nullable=False),
        sa.Column("storage_key", sa.String(length=80), nullable=False, unique=True),
        sa.Column("mime_type", sa.String(length=100), nullable=False),
        sa.Column("size_bytes", sa.Integer(), nullable=False),
        sa.Column("alt_text", sa.String(length=500), nullable=False, server_default=""),
        sa.Column("caption", sa.String(length=1000), nullable=False, server_default=""),
        sa.Column("is_deleted", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_media_assets_uploaded_by_user_id", "media_assets", ["uploaded_by_user_id"])
    op.create_index("ix_media_assets_is_deleted", "media_assets", ["is_deleted"])


def downgrade() -> None:
    op.drop_index("ix_media_assets_is_deleted", table_name="media_assets")
    op.drop_index("ix_media_assets_uploaded_by_user_id", table_name="media_assets")
    op.drop_table("media_assets")
