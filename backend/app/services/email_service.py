import logging
import smtplib
from email.message import EmailMessage

from app.core.config import settings

logger = logging.getLogger(__name__)


def send_password_reset_email(to_email: str, reset_link: str) -> bool:
    """
    Send password reset email via SMTP if configured.
    Returns True if delivered via SMTP, False if handled by dev/log fallback.
    """
    if not settings.SMTP_HOST:
        logger.warning(
            "[DEV EMAIL FALLBACK] Password reset link for %s: %s",
            to_email,
            reset_link,
        )
        return False

    msg = EmailMessage()
    msg["Subject"] = "Reset your SwiftRoute password"
    msg["From"] = settings.SMTP_FROM_EMAIL
    msg["To"] = to_email
    msg.set_content(
        f"Hello,\n\n"
        f"We received a request to reset your SwiftRoute password.\n"
        f"Click the link below (valid for {settings.PASSWORD_RESET_EXPIRE_MINUTES} minutes):\n\n"
        f"{reset_link}\n\n"
        f"If you did not request this, you can safely ignore this email.\n\n"
        f"— SwiftRoute Team"
    )

    with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=15) as server:
        if settings.SMTP_USE_TLS:
            server.starttls()
        if settings.SMTP_USERNAME and settings.SMTP_PASSWORD:
            server.login(settings.SMTP_USERNAME, settings.SMTP_PASSWORD)
        server.send_message(msg)

    return True
