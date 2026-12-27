import secrets
from datetime import datetime, timedelta
from typing import Optional

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.constants import UserRole
from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_refresh_token,
    ensure_utc,
    generate_reset_token,
    hash_password,
    hash_token,
    utc_now,
    verify_password,
)
from app.models.password_reset_token import PasswordResetToken
from app.models.refresh_token import RefreshToken
from app.models.user import User
from app.schemas.auth import ForgotPasswordResponse, TokenResponse, UserSummary
from app.services.email_service import send_password_reset_email


def _issue_tokens(db: Session, user: User) -> TokenResponse:
    access_token, access_expires_at = create_access_token(
        user_id=user.id, role=user.role.value, email=user.email
    )
    refresh_token, refresh_expires_at = create_refresh_token(
        user_id=user.id, role=user.role.value
    )

    db_refresh = RefreshToken(
        user_id=user.id,
        token_hash=hash_token(refresh_token),
        expires_at=refresh_expires_at,
    )
    db.add(db_refresh)
    db.commit()

    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        token_type="bearer",
        expires_at=access_expires_at,
        user=UserSummary.model_validate(user),
    )


def revoke_all_user_refresh_tokens(db: Session, user_id: int) -> None:
    now = utc_now()
    db.query(RefreshToken).filter(
        RefreshToken.user_id == user_id,
        RefreshToken.revoked_at.is_(None),
    ).update({"revoked_at": now}, synchronize_session=False)


def register_user(
    db: Session,
    full_name: str,
    email: str,
    password: str,
    phone: Optional[str] = None,
) -> TokenResponse:
    normalized_email = email.strip().lower()
    existing = db.query(User).filter(User.email == normalized_email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    user = User(
        full_name=full_name.strip(),
        email=normalized_email,
        phone=phone,
        password_hash=hash_password(password),
        role=UserRole.USER,  # Always enforce standard user role on public signup
        is_active=True,
    )
    db.add(user)
    db.flush()
    return _issue_tokens(db, user)


def authenticate_user(db: Session, email: str, password: str) -> TokenResponse:
    normalized_email = email.strip().lower()
    user = db.query(User).filter(User.email == normalized_email).first()
    if not user or not verify_password(password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account has been deactivated. Please contact an administrator.",
        )
    return _issue_tokens(db, user)


def rotate_refresh_token(db: Session, raw_refresh_token: str) -> TokenResponse:
    try:
        payload = decode_refresh_token(raw_refresh_token)
        user_id = int(payload.get("sub", "0"))
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired refresh token. Please sign in again.",
        )

    token_digest = hash_token(raw_refresh_token)
    stored = (
        db.query(RefreshToken)
        .filter(RefreshToken.token_hash == token_digest)
        .first()
    )
    now = utc_now()

    if not stored or stored.revoked_at is not None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token has been revoked. Please sign in again.",
        )
    if ensure_utc(stored.expires_at) <= now:
        stored.revoked_at = now
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session expired. Please sign in again.",
        )

    user = db.query(User).filter(User.id == user_id).first()
    if not user or not user.is_active:
        stored.revoked_at = now
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Account is no longer active.",
        )

    # Rotate: revoke the old refresh token and issue a fresh pair
    stored.revoked_at = now
    db.flush()
    return _issue_tokens(db, user)


def logout_user(db: Session, raw_refresh_token: Optional[str], user_id: Optional[int]) -> None:
    now = utc_now()
    if raw_refresh_token:
        token_digest = hash_token(raw_refresh_token)
        stored = (
            db.query(RefreshToken)
            .filter(RefreshToken.token_hash == token_digest)
            .first()
        )
        if stored and stored.revoked_at is None:
            stored.revoked_at = now
            db.commit()
            return
    if user_id:
        revoke_all_user_refresh_tokens(db, user_id)
        db.commit()


def create_password_reset(db: Session, email: str) -> ForgotPasswordResponse:
    generic_message = (
        "If an account exists with that email, a password reset link has been sent."
    )
    normalized_email = email.strip().lower()
    user = db.query(User).filter(User.email == normalized_email, User.is_active.is_(True)).first()
    if not user:
        return ForgotPasswordResponse(message=generic_message)

    # Invalidate previous unused tokens for this user
    now = utc_now()
    db.query(PasswordResetToken).filter(
        PasswordResetToken.user_id == user.id,
        PasswordResetToken.used_at.is_(None),
    ).update({"used_at": now}, synchronize_session=False)

    raw_token = generate_reset_token()
    expires_at: datetime = now + timedelta(minutes=settings.PASSWORD_RESET_EXPIRE_MINUTES)
    db.add(
        PasswordResetToken(
            user_id=user.id,
            token_hash=hash_token(raw_token),
            expires_at=expires_at,
        )
    )
    db.commit()

    reset_link = f"{settings.FRONTEND_URL.rstrip('/')}/reset-password?token={raw_token}"
    sent_via_smtp = False
    try:
        sent_via_smtp = send_password_reset_email(user.email, reset_link)
    except Exception:
        # Keep response generic even if SMTP fails transiently
        pass

    if not sent_via_smtp and settings.DEMO_RETURN_RESET_LINK:
        return ForgotPasswordResponse(
            message=generic_message,
            demo_reset_token=raw_token,
            demo_reset_link=reset_link,
        )

    return ForgotPasswordResponse(message=generic_message)


def reset_user_password(db: Session, raw_token: str, new_password: str) -> None:
    token_digest = hash_token(raw_token.strip())
    record = (
        db.query(PasswordResetToken)
        .filter(PasswordResetToken.token_hash == token_digest)
        .first()
    )
    now = utc_now()

    if not record or record.used_at is not None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or already used password reset token.",
        )
    if ensure_utc(record.expires_at) <= now:
        record.used_at = now
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password reset token has expired. Please request a new one.",
        )

    user = db.query(User).filter(User.id == record.user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Associated user account not found.",
        )

    user.password_hash = hash_password(new_password)
    record.used_at = now
    revoke_all_user_refresh_tokens(db, user.id)
    db.commit()


def change_user_password(
    db: Session, user: User, current_password: str, new_password: str
) -> None:
    if not verify_password(current_password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password is incorrect.",
        )
    if secrets.compare_digest(current_password, new_password):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="New password must be different from your current password.",
        )
    user.password_hash = hash_password(new_password)
    revoke_all_user_refresh_tokens(db, user.id)
    db.commit()
