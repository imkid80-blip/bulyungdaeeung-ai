# Created: 2026-07-02 14:56:42
# Design Ref: docs/02-design/features/bulyungdaeeung.design.md #4.2 POST /api/auth/login
from __future__ import annotations

from pydantic import BaseModel, EmailStr, Field


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1)


class LoginResponseData(BaseModel):
    access_token: str
    token_type: str = "bearer"


class LoginResponse(BaseModel):
    data: LoginResponseData
