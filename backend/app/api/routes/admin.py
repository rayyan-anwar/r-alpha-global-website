from fastapi import APIRouter, Depends
from app.api.dependencies import require_roles
from app.models.identity import User

router = APIRouter(prefix="/admin", tags=["admin"])

@router.get("/workspace")
def admin_workspace(user: User = Depends(require_roles("super_admin", "website_admin", "product_admin", "content_editor", "hr_admin", "media_admin", "analyst"))) -> dict[str, str]:
    return {"status": "authenticated", "user": str(user.id), "message": "Admin API access granted"}
