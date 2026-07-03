# Created: 2026-07-02 15:22:55
# Design Ref: docs/02-design/features/bulyungdaeeung.design.md #4.2 POST /api/auth/login
from __future__ import annotations

from fastapi import APIRouter, Depends

from backend.app.auth import service
from backend.app.auth.schema import LoginRequest, LoginResponse, LoginResponseData
from backend.app.db.client import get_repository
from backend.app.db.repository import Repository

router = APIRouter(prefix="/auth")


@router.post("/login", response_model=LoginResponse)
def login(body: LoginRequest, repo: Repository = Depends(get_repository)):
    token = service.login(repo, body.email, body.password)
    return LoginResponse(data=LoginResponseData(access_token=token))
