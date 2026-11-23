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


def test_media_path_rejects_traversal_and_hidden_keys(tmp_path, monkeypatch):
    from app.core.media_storage import media_path

    monkeypatch.setenv("MEDIA_STORAGE_DIR", str(tmp_path / "media"))
    for key in ("../outside.png", "nested/file.png", ".hidden.png", ""):
        with pytest.raises(InvalidMedia):
            media_path(key)


def test_media_path_rejects_symlink_escape(tmp_path, monkeypatch):
    from app.core.media_storage import media_path

    root = tmp_path / "media"
    root.mkdir()
    outside = tmp_path / "outside.png"
    outside.write_bytes(b"not public")
    (root / "escape.png").symlink_to(outside)
    monkeypatch.setenv("MEDIA_STORAGE_DIR", str(root))
    with pytest.raises(InvalidMedia):
        media_path("escape.png")


def test_save_media_uses_generated_key_and_round_trips(tmp_path, monkeypatch):
    from app.core.media_storage import media_path, save_media

    monkeypatch.setenv("MEDIA_STORAGE_DIR", str(tmp_path / "media"))
    key = save_media(b"\\x89PNG\\r\\n\\x1a\\ncontent", "image/png")
    assert key.endswith(".png")
    assert media_path(key).read_bytes() == b"\\x89PNG\\r\\n\\x1a\\ncontent"


def test_sanitize_filename_handles_windows_paths_and_control_characters():
    from app.core.media_storage import sanitize_filename

    assert sanitize_filename(r"C:\\private\\brand.png") == "brand.png"
    assert sanitize_filename("../../brand.png") == "brand.png"
    assert sanitize_filename("bad" + chr(0) + "name.png") == "badname.png"
    assert sanitize_filename(None) == "upload"
    assert sanitize_filename("   ") == "upload"
