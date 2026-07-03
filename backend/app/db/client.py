# Created: 2026-07-02 16:15:23
# Design Ref: docs/02-design/features/bulyungdaeeung.design.md #9.4 Infrastructure layer
"""FastAPI dependency that provides the Repository implementation.

Selection order:
  1. DEV_INMEMORY_DB=1  -> seeded in-memory repository (local demo, no Supabase)
  2. otherwise          -> Supabase-backed repository (production)

Tests override this dependency entirely via `app.dependency_overrides`.
"""

from __future__ import annotations

import os
from functools import lru_cache

from backend.app.core.config import settings
from backend.app.db.repository import Repository, SupabaseRepository


@lru_cache
def _get_supabase_client():
    from supabase import create_client  # local import: optional dep only needed in production

    return create_client(settings.supabase_url, settings.supabase_secret_key)


@lru_cache
def _get_dev_repository() -> Repository:
    from backend.app.db.memory import InMemoryRepository, seed_dev_data

    repo = InMemoryRepository()
    seed_dev_data(repo, seed=settings.random_seed)
    return repo


def get_repository() -> Repository:
    if os.environ.get("DEV_INMEMORY_DB") == "1":
        return _get_dev_repository()
    return SupabaseRepository(_get_supabase_client())
