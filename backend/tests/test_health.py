from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_root_endpoint_returns_liveness_for_provider_probes():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"
    assert response.json()["readiness"] == "/ready"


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


def test_csrf_bootstrap_sets_http_only_cookie_and_returns_header_token():
    response = client.get("/api/auth/csrf")
    assert response.status_code == 200
    token = response.json()["csrf_token"]
    assert token
    set_cookie = response.headers.get("set-cookie", "")
    assert "ralpha_csrf=" in set_cookie
    assert "httponly" in set_cookie.lower()
    assert "path=/api" in set_cookie.lower()


def test_csrf_bootstrap_reuses_valid_cookie():
    from app.core.csrf import create_csrf_token
    token = create_csrf_token()
    response = client.get("/api/auth/csrf", cookies={"ralpha_csrf": token})
    assert response.status_code == 200
    assert response.json()["csrf_token"] == token
    assert "set-cookie" not in response.headers


def test_request_observability_adds_correlation_and_timing_headers():
    response = client.get("/health", headers={"X-Request-ID": "trace-id-123456"})
    assert response.headers["x-request-id"] == "trace-id-123456"
    assert response.headers["server-timing"].startswith("app;dur=")


def test_invalid_request_id_is_replaced():
    response = client.get("/health", headers={"X-Request-ID": "bad value with spaces"})
    assert response.status_code == 200
    assert " " not in response.headers["x-request-id"]
    assert len(response.headers["x-request-id"]) == 32


def test_admin_api_responses_are_not_cacheable():
    response = client.get("/api/auth/csrf")
    assert response.status_code == 200
    assert response.headers["cache-control"] == "no-store"
    assert response.headers["pragma"] == "no-cache"


def test_security_headers_are_present_on_public_health_response():
    response = client.get("/health")
    assert response.headers["x-content-type-options"] == "nosniff"
    assert response.headers["x-frame-options"] == "DENY"
    assert response.headers["referrer-policy"] == "strict-origin-when-cross-origin"
    assert response.headers["permissions-policy"] == "camera=(), microphone=(), geolocation=()"
    assert response.headers["cross-origin-resource-policy"] == "same-site"


def test_health_response_is_not_cached_by_default():
    response = client.get("/health")
    assert "no-store" not in response.headers.get("cache-control", "")
