"""Add original source URLs to editorial entries."""
from alembic import op
import sqlalchemy as sa

revision = "0011_editorial_source_url"
down_revision = "0010_content_scheduling"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("content_entries", sa.Column("source_url", sa.String(length=2048), nullable=True))


def downgrade() -> None:
    op.drop_column("content_entries", "source_url")
