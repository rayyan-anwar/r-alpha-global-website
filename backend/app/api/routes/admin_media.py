import os
from pathlib import Path
from uuid import UUID
from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile, status
from fastapi.responses import FileResponse
from sqlalchemy import select, func
from sqlalchemy.orm import Session
from app.api.dependencies import require_roles
from app.core.media_storage import InvalidMedia, MAX_MEDIA_BYTES, media_path, sanitize_filename, save_media, validate_media
from app.db.session import get_db
from app.models.identity import AuditLog, User
from app.models.media import MediaAsset
from app.schemas.media import MediaMetadataUpdate

router = APIRouter(prefix="/admin/media", tags=["admin media"])
MEDIA_ROLES = ("super_admin", "website_admin", "media_admin")
CHUNK_SIZE = 1024 * 1024


def ensure_media_upload_storage_ready() -> None:
    """Fail closed in production until durable private object storage is configured."""
    if os.getenv("APP_ENV", "development").lower() == "production":
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Media uploads are disabled until private persistent object storage and malware scanning are configured.",
        )


def serialize(asset: MediaAsset) -> dict:
    return {
        "id": str(asset.id), "filename": asset.original_filename,
        "mime_type": asset.mime_type, "size_bytes": asset.size_bytes,
        "alt_text": asset.alt_text, "caption": asset.caption,
        "created_at": asset.created_at.isoformat(),
        "preview_url": f"/api/admin/media/{asset.id}/file",
    }


@router.get("")
def list_media(
    q: str | None = Query(default=None, max_length=120),
    limit: int = Query(default=50, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    user: User = Depends(require_roles(*MEDIA_ROLES, "analyst")),
    db: Session = Depends(get_db),
) -> dict:
    query = select(MediaAsset).where(MediaAsset.is_deleted.is_(False))
    if q:
        query = query.where(MediaAsset.original_filename.ilike(f"%{q}%"))
    total = db.scalar(select(func.count()).select_from(query.subquery())) or 0
    rows = db.scalars(query.order_by(MediaAsset.created_at.desc()).offset(offset).limit(limit)).all()
    return {"items": [serialize(row) for row in rows], "total": total, "limit": limit, "offset": offset}


@router.post("", status_code=status.HTTP_201_CREATED)
async def upload_media(
    file: UploadFile = File(...),
    alt_text: str = Form(default="", max_length=500),
    caption: str = Form(default="", max_length=1000),
    user: User = Depends(require_roles(*MEDIA_ROLES)),
    db: Session = Depends(get_db),
) -> dict:
    ensure_media_upload_storage_ready()
    filename = sanitize_filename(file.filename)
    if len(alt_text) > 500 or len(caption) > 1000:
        raise HTTPException(status_code=422, detail="Media metadata is too long")
    chunks = []
    total = 0
    while True:
        chunk = await file.read(CHUNK_SIZE)
        if not chunk:
            break
        total += len(chunk)
        if total > MAX_MEDIA_BYTES:
            raise HTTPException(status_code=413, detail="File exceeds the 10 MB limit")
        chunks.append(chunk)
    data = b"".join(chunks)
    try:
        mime_type = validate_media(data, filename, file.content_type or "application/octet-stream")
        storage_key = save_media(data, mime_type)
    except InvalidMedia as exc:
        raise HTTPException(status_code=415, detail=str(exc))
    asset = MediaAsset(
        uploaded_by_user_id=user.id, original_filename=filename,
        storage_key=storage_key, mime_type=mime_type, size_bytes=len(data),
        alt_text=alt_text.strip(), caption=caption.strip(),
    )
    db.add(asset)
    try:
        db.flush()
        db.add(AuditLog(actor_user_id=user.id, action="media.upload", resource_type="media_asset", resource_id=str(asset.id), details={"mime_type": mime_type, "size_bytes": len(data)}))
        db.commit()
        db.refresh(asset)
    except Exception:
        db.rollback()
        try:
            media_path(storage_key).unlink(missing_ok=True)
        except OSError:
            pass
        raise
    return serialize(asset)


@router.get("/{asset_id}/file")
def get_media_file(
    asset_id: UUID,
    user: User = Depends(require_roles(*MEDIA_ROLES, "analyst")),
    db: Session = Depends(get_db),
):
    asset = db.get(MediaAsset, asset_id)
    if asset is None or asset.is_deleted:
        raise HTTPException(status_code=404, detail="Media asset not found")
    try:
        path = media_path(asset.storage_key)
    except InvalidMedia:
        raise HTTPException(status_code=404, detail="Media file not found")
    if not path.is_file():
        raise HTTPException(status_code=404, detail="Media file not found")
    return FileResponse(path, media_type=asset.mime_type, filename=asset.original_filename, content_disposition_type="inline" if asset.mime_type.startswith("image/") else "attachment", headers={"X-Content-Type-Options": "nosniff", "Cache-Control": "private, no-store"})


@router.patch("/{asset_id}")
def update_media_metadata(
    asset_id: UUID,
    payload: MediaMetadataUpdate,
    user: User = Depends(require_roles(*MEDIA_ROLES)),
    db: Session = Depends(get_db),
) -> dict:
    asset = db.get(MediaAsset, asset_id)
    if asset is None or asset.is_deleted:
        raise HTTPException(status_code=404, detail="Media asset not found")
    try:
        changes = payload.validated_changes()
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))
    for key, value in changes.items():
        setattr(asset, key, value)
    db.add(AuditLog(actor_user_id=user.id, action="media.metadata_update", resource_type="media_asset", resource_id=str(asset.id), details={"fields": sorted(changes)}))
    db.commit()
    db.refresh(asset)
    return serialize(asset)


@router.delete("/{asset_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_media(
    asset_id: UUID,
    user: User = Depends(require_roles(*MEDIA_ROLES)),
    db: Session = Depends(get_db),
):
    asset = db.get(MediaAsset, asset_id)
    if asset is None or asset.is_deleted:
        raise HTTPException(status_code=404, detail="Media asset not found")
    asset.is_deleted = True
    db.add(AuditLog(actor_user_id=user.id, action="media.soft_delete", resource_type="media_asset", resource_id=str(asset.id), details={}))
    db.commit()
    return None
