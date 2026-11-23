import os
import re
from pathlib import Path
from uuid import uuid4

MAX_MEDIA_BYTES = 10 * 1024 * 1024
ALLOWED_TYPES = {
    "image/jpeg": (".jpg", ".jpeg"),
    "image/png": (".png",),
    "image/webp": (".webp",),
    "application/pdf": (".pdf",),
}


class InvalidMedia(ValueError):
    pass


def sanitize_filename(filename: str | None) -> str:
    # Treat both POSIX and Windows separators as path separators, even on Linux.
    basename = (filename or "upload").replace("\\\\", "/").split("/")[-1]
    basename = re.sub(r"[\\x00-\\x1f\\x7f]", "", basename).strip()
    if not basename or basename in {".", ".."}:
        return "upload"
    return basename[:255]


def detect_media_type(data: bytes) -> str:
    if data.startswith(b"\xff\xd8\xff"):
        return "image/jpeg"
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return "image/png"
    if len(data) >= 12 and data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return "image/webp"
    if data.startswith(b"%PDF-"):
        return "application/pdf"
    raise InvalidMedia("Unsupported or unrecognized file content")


def validate_media(data: bytes, filename: str, declared_type: str) -> str:
    if not data:
        raise InvalidMedia("Empty files are not accepted")
    if len(data) > MAX_MEDIA_BYTES:
        raise InvalidMedia("File exceeds the 10 MB limit")
    detected = detect_media_type(data)
    allowed_extensions = ALLOWED_TYPES[detected]
    extension = Path(filename).suffix.lower()
    if extension not in allowed_extensions:
        raise InvalidMedia("File extension does not match its content")
    if declared_type not in (detected, "application/octet-stream"):
        raise InvalidMedia("Declared content type does not match file content")
    return detected


def media_root() -> Path:
    root = Path(os.getenv("MEDIA_STORAGE_DIR", "./storage/media")).expanduser().resolve()
    root.mkdir(parents=True, exist_ok=True)
    return root


def save_media(data: bytes, mime_type: str) -> str:
    extension = ".jpg" if mime_type == "image/jpeg" else ".png" if mime_type == "image/png" else ".webp" if mime_type == "image/webp" else ".pdf"
    key = f"{uuid4().hex}{extension}"
    root = media_root()
    target = root / key
    temporary = root / f".{key}.tmp"
    try:
        with temporary.open("xb") as handle:
            handle.write(data)
        temporary.replace(target)
    finally:
        if temporary.exists():
            temporary.unlink()
    return key


def media_path(storage_key: str) -> Path:
    # Keys are generated server-side and never accepted from a client path.
    if not storage_key or Path(storage_key).name != storage_key or storage_key.startswith("."):
        raise InvalidMedia("Invalid storage key")
    path = (media_root() / storage_key).resolve()
    if path.parent != media_root():
        raise InvalidMedia("Invalid storage key")
    return path
