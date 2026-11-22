"""Initial CMS schema."""
from alembic import op
import sqlalchemy as sa
import uuid
from datetime import datetime, timezone
from sqlalchemy.dialects import postgresql

revision = "0001_initial_schema"
down_revision = None
branch_labels = None
depends_on = None

def upgrade() -> None:
    op.create_table("roles",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("name", sa.String(80), nullable=False, unique=True),
        sa.Column("description", sa.String(240), nullable=False, server_default=""))
    roles = sa.table("roles", sa.column("id", postgresql.UUID(as_uuid=True)), sa.column("name", sa.String), sa.column("description", sa.String))
    op.bulk_insert(roles, [
        {"id": uuid.UUID("20000000-0000-4000-8000-000000000001"), "name": "super_admin", "description": "Full platform administration"},
        {"id": uuid.UUID("20000000-0000-4000-8000-000000000002"), "name": "website_admin", "description": "Website configuration and publishing"},
        {"id": uuid.UUID("20000000-0000-4000-8000-000000000003"), "name": "product_admin", "description": "Venture and product directory management"},
        {"id": uuid.UUID("20000000-0000-4000-8000-000000000004"), "name": "content_editor", "description": "Editorial content drafting and updates"},
        {"id": uuid.UUID("20000000-0000-4000-8000-000000000005"), "name": "hr_admin", "description": "Careers and applications management"},
        {"id": uuid.UUID("20000000-0000-4000-8000-000000000006"), "name": "media_admin", "description": "Media asset organization"},
        {"id": uuid.UUID("20000000-0000-4000-8000-000000000007"), "name": "analyst", "description": "Read-only reporting access"},
    ])
    op.create_table("users",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("email", sa.String(254), nullable=False, unique=True),
        sa.Column("password_hash", sa.String(255), nullable=False),
        sa.Column("display_name", sa.String(120), nullable=False),
        sa.Column("role_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("roles.id")),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("mfa_enabled", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False))
    op.create_index("ix_users_email", "users", ["email"])
    op.create_table("pages",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("slug", sa.String(180), nullable=False, unique=True),
        sa.Column("title", sa.String(240), nullable=False),
        sa.Column("description", sa.Text(), nullable=False, server_default=""),
        sa.Column("status", sa.String(24), nullable=False, server_default="draft"),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False))
    op.create_index("ix_pages_slug", "pages", ["slug"])
    op.create_index("ix_pages_status", "pages", ["status"])
    op.create_table("page_sections",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("page_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("pages.id", ondelete="CASCADE"), nullable=False),
        sa.Column("section_type", sa.String(80), nullable=False),
        sa.Column("heading", sa.String(240), nullable=False, server_default=""),
        sa.Column("body", sa.Text(), nullable=False, server_default=""),
        sa.Column("position", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("is_visible", sa.Boolean(), nullable=False, server_default=sa.true()))
    op.create_index("ix_page_sections_page_id", "page_sections", ["page_id"])
    op.create_table("ventures",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("slug", sa.String(100), nullable=False, unique=True),
        sa.Column("name", sa.String(180), nullable=False),
        sa.Column("summary", sa.Text(), nullable=False, server_default=""),
        sa.Column("category", sa.String(80), nullable=False, server_default="technology"),
        sa.Column("stage", sa.String(40), nullable=False, server_default="planning"),
        sa.Column("website_url", sa.String(500)),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False))
    op.create_index("ix_ventures_slug", "ventures", ["slug"])
    op.create_index("ix_ventures_stage", "ventures", ["stage"])
    ventures = sa.table("ventures", sa.column("id", postgresql.UUID(as_uuid=True)), sa.column("slug", sa.String), sa.column("name", sa.String), sa.column("summary", sa.Text), sa.column("category", sa.String), sa.column("stage", sa.String), sa.column("website_url", sa.String), sa.column("updated_at", sa.DateTime(timezone=True)))
    op.bulk_insert(ventures, [
        {"id": uuid.UUID("10000000-0000-4000-8000-000000000001"), "slug": "aivora", "name": "AIVora", "summary": "AI workspace and multi-model ecosystem", "category": "artificial-intelligence", "stage": "in_development", "website_url": None, "updated_at": datetime.now(timezone.utc)},
        {"id": uuid.UUID("10000000-0000-4000-8000-000000000002"), "slug": "fortis", "name": "FORTIS", "summary": "Programming language and developer ecosystem", "category": "developer-technology", "stage": "planning", "website_url": None, "updated_at": datetime.now(timezone.utc)},
        {"id": uuid.UUID("10000000-0000-4000-8000-000000000003"), "slug": "botforge", "name": "BotForge", "summary": "AI bot development platform", "category": "artificial-intelligence", "stage": "planning", "website_url": None, "updated_at": datetime.now(timezone.utc)},
        {"id": uuid.UUID("10000000-0000-4000-8000-000000000004"), "slug": "fortisni", "name": "Fortisni", "summary": "AI companion and interactive character", "category": "artificial-intelligence", "stage": "concept", "website_url": None, "updated_at": datetime.now(timezone.utc)},
        {"id": uuid.UUID("10000000-0000-4000-8000-000000000005"), "slug": "cooksy", "name": "COOKSY", "summary": "Food technology and cooking platform", "category": "food-technology", "stage": "planning", "website_url": None, "updated_at": datetime.now(timezone.utc)},
        {"id": uuid.UUID("10000000-0000-4000-8000-000000000006"), "slug": "vayro", "name": "VAYRO", "summary": "Footwear and commerce marketplace", "category": "commerce", "stage": "in_development", "website_url": None, "updated_at": datetime.now(timezone.utc)},
        {"id": uuid.UUID("10000000-0000-4000-8000-000000000007"), "slug": "r-trade", "name": "R-Trade", "summary": "Business-to-business marketplace", "category": "commerce", "stage": "planning", "website_url": None, "updated_at": datetime.now(timezone.utc)},
        {"id": uuid.UUID("10000000-0000-4000-8000-000000000008"), "slug": "r-alpha-ayurveda", "name": "R-Alpha Ayurveda", "summary": "Consumer wellness products", "category": "consumer-products", "stage": "planning", "website_url": None, "updated_at": datetime.now(timezone.utc)},
    ])
    op.create_table("contact_inquiries",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("name", sa.String(100), nullable=False),
        sa.Column("email", sa.String(254), nullable=False),
        sa.Column("topic", sa.String(80), nullable=False),
        sa.Column("message", sa.Text(), nullable=False),
        sa.Column("status", sa.String(24), nullable=False, server_default="new"),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False))
    op.create_index("ix_contact_inquiries_email", "contact_inquiries", ["email"])
    op.create_index("ix_contact_inquiries_status", "contact_inquiries", ["status"])
    op.create_index("ix_contact_inquiries_created_at", "contact_inquiries", ["created_at"])
    op.create_table("audit_logs",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("actor_user_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("users.id")),
        sa.Column("action", sa.String(120), nullable=False),
        sa.Column("resource_type", sa.String(80), nullable=False),
        sa.Column("resource_id", sa.String(100)),
        sa.Column("details", postgresql.JSON(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False))
    op.create_index("ix_audit_logs_action", "audit_logs", ["action"])
    op.create_index("ix_audit_logs_created_at", "audit_logs", ["created_at"])

def downgrade() -> None:
    op.drop_index("ix_audit_logs_created_at", table_name="audit_logs")
    op.drop_index("ix_audit_logs_action", table_name="audit_logs")
    op.drop_table("audit_logs")
    op.drop_index("ix_contact_inquiries_created_at", table_name="contact_inquiries")
    op.drop_index("ix_contact_inquiries_status", table_name="contact_inquiries")
    op.drop_index("ix_contact_inquiries_email", table_name="contact_inquiries")
    op.drop_table("contact_inquiries")
    op.drop_index("ix_ventures_stage", table_name="ventures")
    op.drop_index("ix_ventures_slug", table_name="ventures")
    op.drop_table("ventures")
    op.drop_index("ix_page_sections_page_id", table_name="page_sections")
    op.drop_table("page_sections")
    op.drop_index("ix_pages_status", table_name="pages")
    op.drop_index("ix_pages_slug", table_name="pages")
    op.drop_table("pages")
    op.drop_index("ix_users_email", table_name="users")
    op.drop_table("users")
    op.drop_table("roles")
