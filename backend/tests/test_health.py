from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health_endpoint_returns_ok():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_mutating_request_rejects_untrusted_origin():
    response = client.post("/health", headers={"Origin": "https://attacker.example"})
    assert response.status_code == 403
    assert response.json()["detail"] == "Untrusted request origin"

def test_mutating_request_accepts_configured_origin():
    response = client.post("/health", headers={"Origin": "http://localhost:3000"})
    assert response.status_code == 405

def test_non_browser_mutating_request_without_origin_reaches_route():
    response = client.post("/health")
    assert response.status_code == 405


def test_readiness_endpoint_checks_database():
    response = client.get("/ready")
    assert response.status_code == 200
    assert response.json()["status"] == "ready"

from app.core.csrf import create_csrf_token

def test_cookie_mutation_rejects_missing_csrf_token():
    response = client.post(
        "/health",
        headers={"Origin": "http://localhost:3000"},
        cookies={"ralpha_admin_session": "session-placeholder"},
    )
    assert response.status_code == 403
    assert response.json()["detail"] == "CSRF validation failed"

def test_cookie_mutation_accepts_valid_signed_csrf_token():
    token = create_csrf_token()
    response = client.post(
        "/health",
        headers={"Origin": "http://localhost:3000", "X-CSRF-Token": token},
        cookies={"ralpha_admin_session": "session-placeholder", "ralpha_csrf": token},
    )
    assert response.status_code == 405

def test_cookie_mutation_rejects_tampered_csrf_token():
    token = create_csrf_token()
    response = client.post(
        "/health",
        headers={"Origin": "http://localhost:3000", "X-CSRF-Token": token + "tampered"},
        cookies={"ralpha_admin_session": "session-placeholder", "ralpha_csrf": token},
    )
    assert response.status_code == 403
