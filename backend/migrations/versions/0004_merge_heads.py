"""Merge admin sessions and editorial content migration heads."""
revision = "0004_merge_heads"
down_revision = ("0003_admin_sessions", "0003_editorial_content")
branch_labels = None
depends_on = None

def upgrade() -> None:
    pass

def downgrade() -> None:
    pass
