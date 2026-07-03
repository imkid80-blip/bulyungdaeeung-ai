# Created: 2026-07-02 14:53:59
# Design Ref: docs/02-design/features/bulyungdaeeung.design.md #10.3 Environment Variables
"""Centralized environment configuration.

Reads from `.env.local` per Plan doc #8.3 (sensitive values loaded from
.env.local, never committed to Git).
"""

from __future__ import annotations

import os
from dataclasses import dataclass

from dotenv import load_dotenv

_ENV_PATH = os.path.join(os.path.dirname(__file__), "..", "..", "..", ".env.local")
load_dotenv(_ENV_PATH, override=False)


@dataclass(frozen=True)
class Settings:
    supabase_url: str = os.environ.get("SUPABASE_URL", "")
    supabase_secret_key: str = os.environ.get("SUPABASE_SECRET_KEY", "")
    jwt_secret: str = os.environ.get("JWT_SECRET", "dev-only-insecure-secret-change-me")
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = 60 * 8
    random_seed: int = int(os.environ.get("RANDOM_SEED", 42))


settings = Settings()
