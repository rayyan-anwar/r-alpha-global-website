import re\nimport time\nfrom uuid import uuid4\nfrom starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import Response


class RequestObservabilityMiddleware(BaseHTTPMiddleware):
    """Attach a safe correlation ID and prevent caching private API responses."""

    async def dispatch(self, request: Request, call_next) -> Response:
        supplied = request.headers.get("x-request-id", "")
        request_id = supplied if re.fullmatch(r"[A-Za-z0-9_-]{8,64}", supplied) else uuid4().hex
        started = time.perf_counter()
        response = await call_next(request)
        response.headers["X-Request-ID"] = request_id
        if request.url.path.startswith(("/api/auth", "/api/admin")):
            response.headers["Cache-Control"] = "no-store"
            response.headers["Pragma"] = "no-cache"
        response.headers["Server-Timing"] = f"app;dur={(time.perf_counter() - started) * 1000:.1f}"
        return response

class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next) -> Response:
        response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
        response.headers["Cross-Origin-Resource-Policy"] = "same-site"
        if request.url.scheme == "https":
            response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
        return response


from fastapi.responses import JSONResponse
from app.core.config import settings
from app.core.csrf import verify_csrf_token

class TrustedOriginMiddleware(BaseHTTPMiddleware):
    """Reject cross-origin browser mutations before they reach application routes."""
    _UNSAFE_METHODS = {"POST", "PUT", "PATCH", "DELETE"}

    async def dispatch(self, request: Request, call_next) -> Response:
        if request.method in self._UNSAFE_METHODS:
            origin = request.headers.get("origin")
            if origin is not None and origin not in settings.allowed_origins:
                return JSONResponse(
                    status_code=403,
                    content={"detail": "Untrusted request origin"},
                )
            if request.cookies.get("ralpha_admin_session"):
                csrf_cookie = request.cookies.get("ralpha_csrf")
                csrf_header = request.headers.get("x-csrf-token")
                if (
                    origin not in settings.allowed_origins
                    or not csrf_cookie
                    or csrf_header != csrf_cookie
                    or not verify_csrf_token(csrf_cookie)
                ):
                    return JSONResponse(
                        status_code=403,
                        content={"detail": "CSRF validation failed"},
                    )
        return await call_next(request)
