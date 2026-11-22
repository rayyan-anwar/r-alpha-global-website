from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import Response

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
