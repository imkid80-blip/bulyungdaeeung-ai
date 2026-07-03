# Design Ref: docs/02-design/features/bulyungdaeeung.design.md #7 Security Considerations (JWT auth guard)
from __future__ import annotations

from typing import Optional

from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from backend.app.core.errors import UnauthorizedApiError
from backend.app.core.security import decode_access_token

_bearer_scheme = HTTPBearer(auto_error=False)


def get_current_user_email(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(_bearer_scheme),
) -> str:
    if credentials is None:
        raise UnauthorizedApiError("AUTH_REQUIRED")
    payload = decode_access_token(credentials.credentials)
    if payload is None or "sub" not in payload:
        raise UnauthorizedApiError("AUTH_TOKEN_INVALID")
    return payload["sub"]
