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
