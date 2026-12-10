import uuid
from datetime import UTC, datetime, timedelta
from urllib.parse import urlencode

import jwt
from config import get_settings
from database import get_db
from fastapi import APIRouter, Cookie, Depends, HTTPException, Request, Response
from models.refresh_token import RefreshToken
from models.user import User
from repositories.automations import erase_user_automations
from repositories.mail_links import create_mail_link, use_mail_link
from repositories.refresh_tokens import (
    create_refresh_token as store_refresh_token,
    get_refresh_token_by_hash,
    revoke_all_user_refresh_tokens,
    revoke_refresh_token_family,
)
from repositories.scrobbles import delete_scrobbles
from repositories.user_tracks import delete_user_tracks
from repositories.users import (
    create_user,
    delete_user,
    get_lastfm_provider,
    get_user_by_email,
    get_user_by_id,
    release_unconfirmed_email,
)
from routers.deps import (
    clear_auth_cookies,
    get_current_active_user,
    set_auth_cookies,
)
from schemas import (
    AccountDelete,
    EmailOnly,
    GuideUpdate,
    MailLinkUse,
    PasswordChange,
    PasswordReset,
    TimezoneUpdate,
    TokenResponse,
    UserCreate,
    UserLogin,
    WhatsNewSeen,
)
from services.auth import (
    create_access_token,
    create_refresh_token,
    decode_token,
    hash_password,
    hash_refresh_token,
    verify_password,
)
from services.mailer import confirm_address_mail, reset_password_mail, send_mail
from services.rate_limit import (
    DUPLICATE_EMAIL_MESSAGE,
    failed_login_limiter,
    login_limiter,
    mail_link_limiter,
    mail_link_use_limiter,
    rate_limit,
    rate_limit_by_key,
    rate_limit_email_key,
    refresh_limiter,
    register_email_limiter,
    register_limiter,
)
from services.scrobble_sync import stop_scrobble_sync
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.ext.asyncio import AsyncSession

router = APIRouter(prefix="/api/auth", tags=["auth"])


def _build_token_response() -> TokenResponse:
    settings = get_settings()
    return TokenResponse(
        token_type="bearer",
        expires_in=settings.access_token_expire_minutes * 60,
    )


async def _establish_session(
    db: AsyncSession,
    user: User,
    response: Response,
    *,
    error_detail: str,
) -> None:
    """Create tokens, revoke stale refresh tokens, persist the new one, and set cookies.

    Shared by register() and login(). Commits the session; on failure rolls back
    and raises a 500 with the caller-provided detail. Both tokens live in their
    httpOnly cookies only — nothing token-related goes in the response body.
    """
    access_token = create_access_token(user.id)
    refresh_token = create_refresh_token(user.id)

    family = str(uuid.uuid4())
    await revoke_all_user_refresh_tokens(db, user.id)
    await store_refresh_token(db, user.id, refresh_token, family)

    try:
        await db.commit()
    except SQLAlchemyError:
        await db.rollback()
        raise HTTPException(status_code=500, detail=error_detail)

    set_auth_cookies(response, access_token, refresh_token)


CONFIRM_SENT = "We sent you a link. Open it to finish creating your account."
LINK_EXPIRED = "This link no longer works. Ask for a new one."


async def _mail_link(email: str, purpose: str, token: str) -> None:
    """Send a confirmation or reset link; the answer to the browser is the same whether it left or not."""
    settings = get_settings()
    if purpose == "verify":
        subject, body = confirm_address_mail(f"{settings.frontend_url}/confirm-email?{urlencode({'token': token})}")
    else:
        subject, body = reset_password_mail(f"{settings.frontend_url}/reset-password?{urlencode({'token': token})}")
    await send_mail(email, subject, body)


async def _commit_or_500(db: AsyncSession, detail: str) -> None:
    try:
        await db.commit()
    except SQLAlchemyError:
        await db.rollback()
        raise HTTPException(status_code=500, detail=detail)


@router.post("/register", status_code=201)
async def register(
    body: UserCreate,
    request: Request,
    db: AsyncSession = Depends(get_db),
):
    """Create the account and mail a link to confirm the address: nothing opens until it is followed."""
    rate_limit(request, register_limiter)
    email = body.email.strip().lower()

    if len(body.password) < 8:
        raise HTTPException(status_code=422, detail="Password must be at least 8 characters")

    rate_limit_by_key(register_email_limiter, rate_limit_email_key(email))
    # An unconfirmed sign-up doesn't own its address: whoever can open the mailbox takes it.
    await release_unconfirmed_email(db, email)
    if await get_user_by_email(db, email) is not None:
        raise HTTPException(status_code=409, detail=DUPLICATE_EMAIL_MESSAGE)

    user_data = UserCreate(email=email, password=body.password, display_name=body.display_name)
    user = await create_user(db, user_data, hash_password(body.password))
    token = await create_mail_link(db, user.id, "verify")
    await _commit_or_500(db, "Failed to create account")
    await _mail_link(email, "verify", token)
    return {"detail": CONFIRM_SENT}


@router.post("/confirm/resend", status_code=202)
async def resend_confirmation(body: EmailOnly, request: Request, db: AsyncSession = Depends(get_db)):
    """A new confirmation link. Same answer whether the address waits for one or not."""
    rate_limit(request, register_limiter)
    email = body.email.strip().lower()
    rate_limit_by_key(mail_link_limiter, rate_limit_email_key(email))
    user = await get_user_by_email(db, email)
    if user is not None and not user.email_verified and user.password_hash is not None:
        token = await create_mail_link(db, user.id, "verify")
        await _commit_or_500(db, "Failed to send the link")
        await _mail_link(email, "verify", token)
    return {"detail": "If this address waits for a confirmation, a new link is on its way."}


@router.post("/confirm", response_model=TokenResponse)
async def confirm_email(body: MailLinkUse, request: Request, response: Response, db: AsyncSession = Depends(get_db)):
    """The link from the mail: the address is confirmed and the person is signed in."""
    rate_limit(request, mail_link_use_limiter)
    user_id = await use_mail_link(db, body.token, "verify")
    user = await get_user_by_id(db, user_id) if user_id else None
    if user is None:
        await _commit_or_500(db, "Failed to confirm the address")
        raise HTTPException(status_code=400, detail=LINK_EXPIRED)
    user.email_verified = True
    await _establish_session(db, user, response, error_detail="Failed to confirm the address")
    return _build_token_response()


@router.post("/password/forgot", status_code=202)
async def forgot_password(body: EmailOnly, request: Request, db: AsyncSession = Depends(get_db)):
    """Mail a reset link. Same answer whether an account uses the address or not."""
    rate_limit(request, login_limiter)
    email = body.email.strip().lower()
    rate_limit_by_key(mail_link_limiter, rate_limit_email_key(email))
    user = await get_user_by_email(db, email)
    if user is not None and user.password_hash is not None:
        token = await create_mail_link(db, user.id, "reset")
        await _commit_or_500(db, "Failed to send the link")
        await _mail_link(email, "reset", token)
    return {"detail": "If an account uses this address, a link to reset its password is on its way."}


@router.post("/password/reset", response_model=TokenResponse)
async def reset_password(body: PasswordReset, request: Request, response: Response, db: AsyncSession = Depends(get_db)):
    """A new password from the mailed link: every other device is signed out, this one is signed in."""
    rate_limit(request, mail_link_use_limiter)
    user_id = await use_mail_link(db, body.token, "reset")
    user = await get_user_by_id(db, user_id) if user_id else None
    if user is None or user.password_hash is None:
        await _commit_or_500(db, "Failed to change password")
        raise HTTPException(status_code=400, detail=LINK_EXPIRED)
    user.password_hash = hash_password(body.password)
    # Opening the mail proves the address too.
    user.email_verified = True
    await _establish_session(db, user, response, error_detail="Failed to change password")
    return _build_token_response()


@router.post("/login", response_model=TokenResponse)
async def login(
    body: UserLogin,
    request: Request,
    response: Response,
    db: AsyncSession = Depends(get_db),
):
    rate_limit(request, login_limiter)
    email = body.email.strip().lower()
    # Checked before the password, or the answer to a blocked try would still tell a right guess.
    account = rate_limit_email_key(email)
    failed_login_limiter.refuse_if_full(account)

    user = await get_user_by_email(db, email)
    if user is None or user.password_hash is None or not verify_password(body.password, user.password_hash):
        failed_login_limiter.record(account)
        raise HTTPException(status_code=401, detail="Invalid email or password")
    if not user.email_verified:
        raise HTTPException(status_code=403, detail="Confirm your email first: open the link we sent you, or ask for a new one.")

    await _establish_session(
        db, user, response, error_detail="Failed to log in"
    )

    return _build_token_response()


# Two tabs refreshing at once send the same token; the loser of the race
# arrives just after rotation. Within this window it gets a sibling token
# instead of being treated as theft (which would log both tabs out).
REFRESH_REUSE_GRACE = timedelta(seconds=30)


async def _in_rotation_grace(db: AsyncSession, token: RefreshToken) -> bool:
    """True when the token was rotated away moments ago and its replacement is live.

    Logout and family revocation never set ``replaced_by``, so they get no grace.
    """
    if token.replaced_by is None:
        return False
    replacement = await db.get(RefreshToken, token.replaced_by)
    return (
        replacement is not None
        and not replacement.revoked
        and replacement.created_at >= datetime.now(UTC) - REFRESH_REUSE_GRACE
    )


@router.post("/refresh", response_model=TokenResponse)
async def refresh(
    request: Request,
    response: Response,
    refresh_token: str | None = Cookie(None),
    db: AsyncSession = Depends(get_db),
):
    rate_limit(request, refresh_limiter)
    if refresh_token is None:
        raise HTTPException(status_code=401, detail="Not authenticated")

    try:
        payload = decode_token(refresh_token, expected_typ="refresh")
        user_id: str | None = payload.get("sub")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    if user_id is None:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    token_hash = hash_refresh_token(refresh_token)
    stored_token = await get_refresh_token_by_hash(db, token_hash)

    if stored_token is None:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    if stored_token.revoked and not await _in_rotation_grace(db, stored_token):
        # Token reuse detected — revoke entire family to prevent stolen token usage
        await revoke_refresh_token_family(db, stored_token.family)
        try:
            await db.commit()
        except SQLAlchemyError:
            await db.rollback()
            raise HTTPException(status_code=500, detail="Failed to refresh token")
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    if stored_token.expires_at < datetime.now(UTC):
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    family = stored_token.family

    new_access_token = create_access_token(user_id)
    new_refresh_token = create_refresh_token(user_id)

    new_rt = await store_refresh_token(db, user_id, new_refresh_token, family)

    stored_token.revoked = True
    stored_token.replaced_by = new_rt.id
    await db.flush()

    try:
        await db.commit()
    except SQLAlchemyError:
        await db.rollback()
        raise HTTPException(status_code=500, detail="Failed to refresh token")

    set_auth_cookies(response, new_access_token, new_refresh_token)

    return _build_token_response()


@router.post("/logout")
async def logout(
    response: Response,
    refresh_token: str | None = Cookie(None),
    db: AsyncSession = Depends(get_db),
):
    if refresh_token is not None:
        token_hash = hash_refresh_token(refresh_token)
        stored_token = await get_refresh_token_by_hash(db, token_hash)
        if stored_token is not None:
            stored_token.revoked = True
            await db.flush()

        try:
            await db.commit()
        except SQLAlchemyError:
            await db.rollback()
            raise HTTPException(status_code=500, detail="Failed to log out")

    clear_auth_cookies(response)

    return {"detail": "Logged out"}


@router.get("/me")
async def me(
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    lastfm_provider = await get_lastfm_provider(db, current_user.id)
    lastfm_username = lastfm_provider.provider_user_id if lastfm_provider else None

    return {
        "id": current_user.id,
        "email": current_user.email,
        "display_name": current_user.display_name,
        "lastfm_username": lastfm_username,
        "is_lastfm_linked": lastfm_username is not None,
        "timezone": current_user.timezone,
        "has_password": current_user.password_hash is not None,
        "guide_done_at": current_user.guide_done_at,
        "whats_new_seen": current_user.whats_new_seen,
    }


@router.put("/me/guide")
async def set_guide(
    body: GuideUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Remember the newcomer's guide as done, so it never starts by itself again on any device."""
    current_user.guide_done_at = datetime.now(UTC) if body.done else None
    try:
        await db.commit()
    except SQLAlchemyError:
        await db.rollback()
        raise HTTPException(status_code=500, detail="Failed to save the guide")
    return {"guide_done_at": current_user.guide_done_at}


@router.put("/me/whats-new")
async def set_whats_new_seen(
    body: WhatsNewSeen,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Remember the latest release notes read, on every device."""
    current_user.whats_new_seen = body.version
    try:
        await db.commit()
    except SQLAlchemyError:
        await db.rollback()
        raise HTTPException(status_code=500, detail="Failed to save the release notes read")
    return {"whats_new_seen": current_user.whats_new_seen}


@router.put("/me/timezone")
async def set_timezone(
    body: TimezoneUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Store the zone the user's cron schedules are read in."""
    current_user.timezone = body.timezone
    try:
        await db.commit()
    except SQLAlchemyError:
        await db.rollback()
        raise HTTPException(status_code=500, detail="Failed to save timezone")
    return {"timezone": body.timezone}


@router.put("/me/password")
async def change_password(
    body: PasswordChange,
    request: Request,
    response: Response,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Every other device is signed out; this one gets a fresh session."""
    rate_limit(request, login_limiter)
    if current_user.password_hash is None:
        raise HTTPException(status_code=400, detail="This account signs in with Google or Discord")
    if not verify_password(body.current_password, current_user.password_hash):
        raise HTTPException(status_code=400, detail="Your current password is wrong")
    current_user.password_hash = hash_password(body.password)
    await _establish_session(db, current_user, response, error_detail="Failed to change password")
    return {"detail": "Password changed"}


@router.post("/me/delete")
async def delete_account(
    body: AccountDelete,
    response: Response,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Everything the account holds is erased; only an empty, soft-deleted users row stays."""
    # A Discord account can have no email to type back.
    if body.confirm.strip().lower() != (current_user.email or "delete").lower():
        raise HTTPException(status_code=400, detail="That does not match")
    stop_scrobble_sync(current_user.id)
    await delete_scrobbles(db, current_user.id)
    await delete_user_tracks(db, current_user.id)
    await erase_user_automations(db, current_user.id)
    await delete_user(db, current_user.id)
    try:
        await db.commit()
    except SQLAlchemyError:
        await db.rollback()
        raise HTTPException(status_code=500, detail="Failed to delete the account")
    clear_auth_cookies(response)
    return {"detail": "Account deleted"}
