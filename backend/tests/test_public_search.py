from datetime import datetime, timezone

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

import app.models  # noqa: F401 - register ORM models
from app.db.base import Base
from app.db.session import get_db
from app.main import app
from app.models.content import Page, PageSection
from app.models.editorial import ContentEntry


@pytest.fixture()
def public_search_client():
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(engine)
    TestingSession = sessionmaker(bind=engine, autoflush=False, autocommit=False)
    db = TestingSession()

    page = Page(
        slug="research-lab",
        title="Research Lab",
        description="Applied science and engineering.",
        status="published",
    )
    page.sections.append(PageSection(
        section_type="content",
        heading="Machine learning research",
        body="Experiments in responsible artificial intelligence.",
        position=0,
        is_visible=True,
    ))
    page.sections.append(PageSection(
        section_type="private-note",
        heading="Internal draft note",
        body="Confidential planning",
        position=1,
        is_visible=False,
    ))
    db.add(page)
    db.add(Page(
        slug="unpublished-page",
        title="Machine learning draft",
        description="This page is not public.",
        status="draft",
    ))
    db.add(ContentEntry(
        slug="ai-update",
        title="AI research update",
        summary="A published research note.",
        body="A longer update about machine learning systems.",
        content_type="research_update",
        status="published",
        published_at=datetime.now(timezone.utc),
    ))
    db.add(ContentEntry(
        slug="verified-tech-brief",
        title="Semiconductor research breakthrough",
        summary="An independently reviewed technical news brief.",
        body="Research details and implications.",
        content_type="technology_news",
        source_url="https://example.com/research",
        status="published",
        published_at=datetime.now(timezone.utc),
    ))
    db.add(ContentEntry(
        slug="draft-update",
        title="Machine learning draft update",
        summary="Not public.",
        body="Draft editorial text.",
        content_type="news",
        status="draft",
    ))
    db.commit()

    def override_get_db():
        try:
            yield db
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db
    client = TestClient(app)
    try:
        yield client
    finally:
        client.close()
        app.dependency_overrides.clear()
        db.close()
        Base.metadata.drop_all(engine)
        engine.dispose()


def test_search_returns_published_pages_and_editorial_entries(public_search_client):
    response = public_search_client.get("/api/search?q=machine%20learning")
    assert response.status_code == 200, response.text
    payload = response.json()
    assert {item["href"] for item in payload["items"]} == {
        "/pages/research-lab",
        "/news/ai-update",
    }
    assert payload["total"] == 2


def test_search_does_not_expose_drafts_or_hidden_sections(public_search_client):
    hidden_section = public_search_client.get("/api/search?q=confidential")
    draft_page = public_search_client.get("/api/search?q=unpublished")
    draft_entry = public_search_client.get("/api/search?q=not%20public")
    assert hidden_section.json()["total"] == 0
    assert draft_page.json()["total"] == 0
    assert draft_entry.json()["total"] == 0


def test_technology_news_feed_filters_to_published_technical_entries(public_search_client):
    response = public_search_client.get("/api/content?content_type=technology_news")
    assert response.status_code == 200, response.text
    payload = response.json()
    assert [item["slug"] for item in payload] == ["verified-tech-brief"]
    assert payload[0]["source_url"] == "https://example.com/research"


def test_search_limits_query_and_result_count(public_search_client):
    short_query = public_search_client.get("/api/search?q=x")
    assert short_query.status_code == 422
    limited = public_search_client.get("/api/search?q=machine%20learning&limit=1")
    assert limited.status_code == 200
    assert len(limited.json()["items"]) == 1
