import pytest
from fastapi import HTTPException

from app.api.routes.admin_media import ensure_media_upload_storage_ready


def test_production_media_uploads_fail_closed_until_private_storage_is_ready(monkeypatch):
    monkeypatch.setenv("APP_ENV", "production")
    with pytest.raises(HTTPException) as error:
        ensure_media_upload_storage_ready()
    assert error.value.status_code == 503
    assert "private persistent object storage" in error.value.detail


def test_development_media_uploads_remain_available(monkeypatch):
    monkeypatch.setenv("APP_ENV", "development")
    assert ensure_media_upload_storage_ready() is None
