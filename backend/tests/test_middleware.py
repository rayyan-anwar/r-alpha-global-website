from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.core.config import settings
from app.core.csrf import create_csrf_token
from app.core.middleware import TrustedOriginMiddleware


def build_client():
    app = FastAPI()
    app.add_middleware(TrustedOriginMiddleware)

    @app.post("/api/admin/change")
    def change():
        return {"ok": True}

    @app.post("/api/contact")
    def contact():
        return {"ok": True}

    return TestClient(app)


def test_cookie_authenticated_mutation_requires_origin_and_csrf(monkeypatch):
    monkeypatch.setattr(settings, "allowed_origins", ["https://admin.example.com"])
    client = build_client()
    csrf = create_csrf_token()

    missing_origin = client.post(
        "/api/admin/change",
        cookies={"ralpha_admin_session": "session", "ralpha_csrf": csrf},
        headers={"X-CSRF-Token": csrf},
    )
    assert missing_origin.status_code == 403

    missing_header = client.post(
        "/api/admin/change",
        cookies={"ralpha_admin_session": "session", "ralpha_csrf": csrf},
        headers={"Origin": "https://admin.example.com"},
    )
    assert missing_header.status_code == 403


def test_cookie_authenticated_mutation_rejects_untrusted_origin(monkeypatch):
    monkeypatch.setattr(settings, "allowed_origins", ["https://admin.example.com"])
    client = build_client()
    csrf = create_csrf_token()
    response = client.post(
        "/api/admin/change",
        cookies={"ralpha_admin_session": "session", "ralpha_csrf": csrf},
        headers={"Origin": "https://attacker.example", "X-CSRF-Token": csrf},
    )
    assert response.status_code == 403


def test_cookie_authenticated_mutation_accepts_valid_origin_and_csrf(monkeypatch):
    monkeypatch.setattr(settings, "allowed_origins", ["https://admin.example.com"])
    client = build_client()
    csrf = create_csrf_token()
    response = client.post(
        "/api/admin/change",
        cookies={"ralpha_admin_session": "session", "ralpha_csrf": csrf},
        headers={"Origin": "https://admin.example.com", "X-CSRF-Token": csrf},
    )
    assert response.status_code == 200


def test_public_contact_post_without_admin_cookie_is_not_blocked(monkeypatch):
    monkeypatch.setattr(settings, "allowed_origins", ["https://admin.example.com"])
    client = build_client()
    response = client.post("/api/contact")
    assert response.status_code == 200
