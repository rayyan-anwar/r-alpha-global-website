from email.message import EmailMessage

from app.core import config
from app.services import contact_notifications


class FakeSMTP:
    sent = []

    def __init__(self, *args, **kwargs):
        self.args = args
        self.kwargs = kwargs

    def __enter__(self):
        return self

    def __exit__(self, *args):
        return False

    def starttls(self, **kwargs):
        pass

    def login(self, username, password):
        pass

    def send_message(self, message: EmailMessage):
        self.sent.append(message)


def configure_smtp(monkeypatch):
    monkeypatch.setattr(config.settings, "smtp_host", "smtp.example.com")
    monkeypatch.setattr(config.settings, "smtp_port", 587)
    monkeypatch.setattr(config.settings, "smtp_username", "user")
    monkeypatch.setattr(config.settings, "smtp_password", "secret")
    monkeypatch.setattr(config.settings, "smtp_from_email", "website@example.com")
    monkeypatch.setattr(config.settings, "contact_notification_email", "owner@example.com")
    monkeypatch.setattr(config.settings, "smtp_starttls", True)


def test_contact_notification_skips_when_not_configured(monkeypatch):
    monkeypatch.setattr(config.settings, "smtp_host", "")
    assert contact_notifications.send_contact_notification(
        name="Rayyan", email="rayyan@example.com", topic="General", message="Hello there."
    ) == "not_configured"


def test_contact_notification_sends_replyable_email(monkeypatch):
    configure_smtp(monkeypatch)
    FakeSMTP.sent.clear()
    monkeypatch.setattr(contact_notifications.smtplib, "SMTP", FakeSMTP)

    result = contact_notifications.send_contact_notification(
        name="Rayyan", email="rayyan@example.com", topic="General", message="Hello there."
    )

    assert result == "sent"
    assert len(FakeSMTP.sent) == 1
    assert FakeSMTP.sent[0]["To"] == "owner@example.com"
    assert FakeSMTP.sent[0]["Reply-To"] == "rayyan@example.com"
    assert "Hello there." in FakeSMTP.sent[0].get_content()


def test_contact_notification_failure_does_not_raise(monkeypatch):
    configure_smtp(monkeypatch)

    class BrokenSMTP(FakeSMTP):
        def send_message(self, message):
            raise OSError("SMTP unavailable")

    monkeypatch.setattr(contact_notifications.smtplib, "SMTP", BrokenSMTP)
    assert contact_notifications.send_contact_notification(
        name="Rayyan", email="rayyan@example.com", topic="General", message="Hello there."
    ) == "failed"
