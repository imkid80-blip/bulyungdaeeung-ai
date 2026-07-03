# Design Ref: docs/02-design/features/bulyungdaeeung.design.md #4.2 POST /api/auth/login
# Plan SC: single-admin-account email/password login auth (FR-10)
from __future__ import annotations

from backend.app.core.errors import UnauthorizedApiError
from backend.app.core.security import create_access_token, verify_password
from backend.app.db.repository import Repository


def login(repo: Repository, email: str, password: str) -> str:
    user = repo.get_user_by_email(email)
    if user is None or not verify_password(password, user["password_hash"]):
        raise UnauthorizedApiError("LOGIN_INVALID_CREDENTIALS")
    return create_access_token(subject=user["email"])
