"""Seed CACE into the production venture directory."""
from alembic import op
import sqlalchemy as sa

revision = "0012_seed_cace_venture"
down_revision = "0011_editorial_source_url"
branch_labels = None
depends_on = None


def upgrade() -> None:
    # Keep the public venture catalogue consistent with the website.
    # ON CONFLICT preserves any CACE record already created by an administrator.
    op.execute(
        sa.text(
            """
            INSERT INTO ventures (
                id, slug, name, summary, category, stage, website_url, updated_at
            )
            VALUES (
                '10000000-0000-4000-8000-000000000009'::uuid,
                'cace',
                'CACE',
                'Local-first compute analysis and workload readiness',
                'technology',
                'in_development',
                NULL,
                CURRENT_TIMESTAMP
            )
            ON CONFLICT (slug) DO NOTHING
            """
        )
    )


def downgrade() -> None:
    # Intentionally retain the record: an administrator may have edited it
    # after the migration was applied, and rolling back code must not erase data.
    pass
