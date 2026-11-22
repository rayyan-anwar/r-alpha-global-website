import pytest
from app.core.media_storage import InvalidMedia, detect_media_type, validate_media


def test_detects_png_signature():
    payload = b"\x89PNG\r\n\x1a\n" + b"test"
    assert detect_media_type(payload) == "image/png"
    assert validate_media(payload, "brand.png", "image/png") == "image/png"


def test_rejects_extension_content_mismatch():
    payload = b"\x89PNG\r\n\x1a\n" + b"test"
    with pytest.raises(InvalidMedia):
        validate_media(payload, "brand.jpg", "image/png")


def test_rejects_declared_mime_mismatch():
    payload = b"%PDF-1.7 test"
    with pytest.raises(InvalidMedia):
        validate_media(payload, "brief.pdf", "image/png")


def test_rejects_svg_and_unknown_content():
    with pytest.raises(InvalidMedia):
        validate_media(b"<svg></svg>", "logo.svg", "image/svg+xml")


def test_rejects_oversized_files():
    payload = b"%PDF-1.7" + (b"x" * (10 * 1024 * 1024))
    with pytest.raises(InvalidMedia):
        validate_media(payload, "large.pdf", "application/pdf")
