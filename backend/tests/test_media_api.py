import uuid
from datetime import datetime, timedelta, timezone

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

import app.models  # noqa: F401 - register all ORM models
from app.db.base import Base
from app.db.session import get_db
from app.main import app
from app.core.security import create_access_token
from app.core.config import settings
from app.models.identity import AdminSession, Role, User


@pytest.fixture()
def media_api(monkeypatch):
    # Keep test credentials valid even on runners with clock skew.
    monkeypatch.setattr(settings, "access_token_minutes", 120)
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(engine)
    TestingSession = sessionmaker(bind=engine, autoflush=False, autocommit=False)
    db = TestingSession()
    roles = {name: Role(name=name, description=name) for name in ("media_admin", "analyst", "content_editor", "website_admin", "super_admin", "product_admin")}
    db.add_all(roles.values())
    db.flush()
    users = {}
    tokens = {}
    for role_name, role in roles.items():
        user = User(
            email=f"{role_name}@example.test",
            password_hash="not-used",
            display_name=role_name,
            role_id=role.id,
            is_active=True,
        )
        db.add(user)
        db.flush()
        session_id = uuid.uuid4()
        db.add(AdminSession(
            id=session_id,
            user_id=user.id,
            expires_at=datetime.now(timezone.utc) + timedelta(hours=2),
        ))
        token, _ = create_access_token(str(user.id), role_name, str(session_id))
        users[role_name] = user
        tokens[role_name] = token
    db.commit()

    def override_get_db():
        try:
            yield db
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db
    client = TestClient(app)
    try:
        yield client, db, users, tokens
    finally:
        client.close()
        app.dependency_overrides.clear()
        db.close()
        Base.metadata.drop_all(engine)
        engine.dispose()


def auth(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}


PNG = bytes.fromhex("89504e470d0a1a0a") + b"minimal-test-image"


def test_media_upload_preview_metadata_and_soft_delete(media_api, monkeypatch, tmp_path):
    client, db, users, tokens = media_api
    monkeypatch.setenv("MEDIA_STORAGE_DIR", str(tmp_path))

    response = client.post(
        "/api/admin/media",
        headers=auth(tokens["media_admin"]),
        files={"file": ("brand.png", PNG, "image/png")},
        data={"alt_text": "  R-Alpha mark  ", "caption": "  Brand asset  "},
    )
    assert response.status_code == 201, response.text
    asset = response.json()
    assert asset["filename"] == "brand.png"
    assert asset["alt_text"] == "R-Alpha mark"
    assert asset["caption"] == "Brand asset"
    assert asset["size_bytes"] == len(PNG)

    listing = client.get("/api/admin/media", headers=auth(tokens["analyst"]))
    assert listing.status_code == 200
    assert listing.json()["total"] == 1
    assert listing.json()["items"][0]["id"] == asset["id"]

    preview = client.get(asset["preview_url"], headers=auth(tokens["analyst"]))
    assert preview.status_code == 200
    assert preview.content == PNG
    assert preview.headers["x-content-type-options"] == "nosniff"
    assert "no-store" in preview.headers["cache-control"]

    updated = client.patch(
        f"/api/admin/media/{asset['id']}",
        headers=auth(tokens["media_admin"]),
        json={"alt_text": "Updated accessible description"},
    )
    assert updated.status_code == 200
    assert updated.json()["alt_text"] == "Updated accessible description"

    deleted = client.delete(f"/api/admin/media/{asset['id']}", headers=auth(tokens["media_admin"]))
    assert deleted.status_code == 204
    assert client.get("/api/admin/media", headers=auth(tokens["analyst"])).json()["total"] == 0
    assert client.get(asset["preview_url"], headers=auth(tokens["analyst"])).status_code == 404


def test_media_upload_rejects_unsupported_and_oversized_files(media_api):
    client, _, _, tokens = media_api
    unsupported = client.post(
        "/api/admin/media",
        headers=auth(tokens["media_admin"]),
        files={"file": ("script.svg", b"<svg></svg>", "image/svg+xml")},
    )
    assert unsupported.status_code == 415

    oversized = client.post(
        "/api/admin/media",
        headers=auth(tokens["media_admin"]),
        files={"file": ("large.png", PNG + (b"x" * (10 * 1024 * 1024)), "image/png")},
    )
    assert oversized.status_code == 413


def test_media_permissions_and_csrf_cookie_protection(media_api, monkeypatch, tmp_path):
    client, _, _, tokens = media_api
    monkeypatch.setenv("MEDIA_STORAGE_DIR", str(tmp_path))

    denied = client.post(
        "/api/admin/media",
        headers=auth(tokens["analyst"]),
        files={"file": ("brand.png", PNG, "image/png")},
    )
    assert denied.status_code == 403

    editor_denied = client.post(
        "/api/admin/media",
        headers=auth(tokens["content_editor"]),
        files={"file": ("brand.png", PNG, "image/png")},
    )
    assert editor_denied.status_code == 403

    # Cookie-authenticated browser mutations require both the signed CSRF cookie
    # and matching header, even when the session itself is valid.
    client.cookies.set("ralpha_admin_session", tokens["media_admin"], path="/api")
    blocked = client.post(
        "/api/admin/media",
        headers={"Origin": "http://localhost:3000"},
        files={"file": ("brand.png", PNG, "image/png")},
    )
    assert blocked.status_code == 403



def test_cms_page_sections_publish_revision_and_restore_workflow(media_api):
    client, db, users, tokens = media_api
    editor_headers = auth(tokens["content_editor"])
    admin_headers = auth(tokens["website_admin"])

    created = client.post(
        "/api/admin/pages",
        headers=editor_headers,
        json={"slug": "workflow-test", "title": "Workflow test", "description": "Initial draft"},
    )
    assert created.status_code == 201, created.text
    page_id = created.json()["id"]
    assert created.json()["status"] == "draft"

    section = client.post(
        f"/api/admin/pages/{page_id}/sections",
        headers=editor_headers,
        json={"section_type": "hero", "heading": "First heading", "body": "Draft content"},
    )
    assert section.status_code == 201, section.text
    section_id = section.json()["id"]

    updated_section = client.patch(
        f"/api/admin/pages/{page_id}/sections/{section_id}",
        headers=editor_headers,
        json={"heading": "Revised heading", "is_visible": True},
    )
    assert updated_section.status_code == 200

    page_update = client.patch(
        f"/api/admin/pages/{page_id}",
        headers=editor_headers,
        json={"title": "Workflow test updated", "description": "Updated draft"},
    )
    assert page_update.status_code == 200
    assert page_update.json()["title"] == "Workflow test updated"

    revisions = client.get(f"/api/admin/pages/{page_id}/revisions", headers=editor_headers)
    assert revisions.status_code == 200
    assert len(revisions.json()) >= 2
    revision_id = next(row["id"] for row in revisions.json() if row["action"] == "before_update")

    denied_publish = client.post(f"/api/admin/pages/{page_id}/publish", headers=editor_headers)
    assert denied_publish.status_code == 403

    published = client.post(f"/api/admin/pages/{page_id}/publish", headers=admin_headers)
    assert published.status_code == 200
    assert published.json()["status"] == "published"

    restored = client.post(
        f"/api/admin/pages/{page_id}/revisions/{revision_id}/restore",
        headers=admin_headers,
    )
    assert restored.status_code == 200, restored.text
    assert restored.json()["status"] == "draft"
    assert restored.json()["title"] == "Workflow test"
    assert restored.json()["restored_revision_id"] == revision_id

    audit_actions = [row.action for row in db.query(__import__("app.models.identity", fromlist=["AuditLog"]).AuditLog).all()]
    assert "page.create" in audit_actions
    assert "page.publish" in audit_actions
    assert "page.revision.restore" in audit_actions



def test_editorial_scheduling_and_role_permissions(media_api):
    client, db, users, tokens = media_api
    editor_headers = auth(tokens["content_editor"])
    admin_headers = auth(tokens["website_admin"])
    root_headers = auth(tokens["super_admin"])

    created = client.post(
        "/api/admin/content",
        headers=editor_headers,
        json={"slug": "scheduled-release", "title": "Scheduled release", "summary": "Embargoed", "body": "Launch copy"},
    )
    assert created.status_code == 201, created.text
    entry_id = created.json()["id"]
    assert created.json()["status"] == "draft"

    forbidden = client.post(
        f"/api/admin/content/{entry_id}/schedule",
        headers=editor_headers,
        json={"scheduled_at": (datetime.now(timezone.utc) + timedelta(hours=1)).isoformat()},
    )
    assert forbidden.status_code == 403

    scheduled_at = datetime.now(timezone.utc) + timedelta(hours=1)
    scheduled = client.post(
        f"/api/admin/content/{entry_id}/schedule",
        headers=admin_headers,
        json={"scheduled_at": scheduled_at.isoformat()},
    )
    assert scheduled.status_code == 200, scheduled.text
    assert scheduled.json()["status"] == "scheduled"
    assert scheduled.json()["scheduled_at"] is not None

    past = client.post(
        f"/api/admin/content/{entry_id}/schedule",
        headers=admin_headers,
        json={"scheduled_at": (datetime.now(timezone.utc) - timedelta(minutes=1)).isoformat()},
    )
    assert past.status_code == 422

    # Simulate the scheduler's due-time boundary without sleeping in CI.
    from app.models.editorial import ContentEntry
    entry = db.get(ContentEntry, uuid.UUID(entry_id))
    entry.scheduled_at = datetime.now(timezone.utc) - timedelta(seconds=1)
    db.commit()

    denied_runner = client.post("/api/admin/content/publish-due", headers=auth(tokens["product_admin"]))
    assert denied_runner.status_code == 403

    published = client.post("/api/admin/content/publish-due", headers=root_headers)
    assert published.status_code == 200, published.text
    assert published.json()["published"] == 1
    public = client.get("/api/content/scheduled-release")
    assert public.status_code == 200
    assert public.json()["title"] == "Scheduled release"
    assert public.json()["published_at"] is not None


def test_admin_user_role_and_access_permissions(media_api):
    client, _, users, tokens = media_api
    root_headers = auth(tokens["super_admin"])
    editor_headers = auth(tokens["content_editor"])
    target_id = users["analyst"].id

    denied_list = client.get("/api/admin/users", headers=editor_headers)
    assert denied_list.status_code == 403

    listed = client.get("/api/admin/users", headers=root_headers)
    assert listed.status_code == 200
    assert listed.json()["total"] == 6

    denied_role_change = client.patch(
        f"/api/admin/users/{target_id}/role",
        headers=editor_headers,
        json={"role_name": "media_admin"},
    )
    assert denied_role_change.status_code == 403

    changed = client.patch(
        f"/api/admin/users/{target_id}/role",
        headers=root_headers,
        json={"role_name": "media_admin"},
    )
    assert changed.status_code == 200
    assert changed.json()["role"] == "media_admin"

    deactivated = client.patch(
        f"/api/admin/users/{target_id}/access",
        headers=root_headers,
        json={"is_active": False},
    )
    assert deactivated.status_code == 200
    assert deactivated.json()["is_active"] is False

    self_deactivate = client.patch(
        f"/api/admin/users/{users['super_admin'].id}/access",
        headers=root_headers,
        json={"is_active": False},
    )
    assert self_deactivate.status_code == 400
