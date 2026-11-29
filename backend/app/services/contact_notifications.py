from email.message import EmailMessage
import smtplib
import ssl

from app.core.config import settings


def send_contact_notification(*, name: str, email: str, topic: str, message: str) -> str:
    """Send an optional inbox notification after the inquiry is safely stored."""
    required = (
        settings.smtp_host,
        settings.smtp_from_email,
        settings.contact_notification_email,
    )
    if not all(required):
        return "not_configured"

    mail = EmailMessage()
    mail["Subject"] = "New R-Alpha website inquiry"
    mail["From"] = settings.smtp_from_email
    mail["To"] = settings.contact_notification_email
    mail["Reply-To"] = email
    mail.set_content(
        f"Name: {name}\nEmail: {email}\nTopic: {topic}\n\n{message}\n"
    )

    try:
        if settings.smtp_port == 465:
            client = smtplib.SMTP_SSL(
                settings.smtp_host,
                settings.smtp_port,
                timeout=8,
                context=ssl.create_default_context(),
            )
        else:
            client = smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=8)
        with client:
            if settings.smtp_port != 465 and settings.smtp_starttls:
                client.starttls(context=ssl.create_default_context())
            if settings.smtp_username:
                client.login(settings.smtp_username, settings.smtp_password)
            client.send_message(mail)
    except (OSError, smtplib.SMTPException, TimeoutError):
        return "failed"
    return "sent"
