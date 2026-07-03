# Created: 2026-07-02 14:54:45
# Design Ref: docs/02-design/features/bulyungdaeeung.design.md #3 Data Model, #9.4 Layer Assignment
"""Repository interface between services and the data store.

Services depend on this `Repository` protocol, not on the Supabase client
directly. `SupabaseRepository` is the production implementation; tests inject
an in-memory fake (see backend/tests/conftest.py) so pytest never touches a
live Supabase project, per team decision on the module-2 test strategy.
"""

from __future__ import annotations

from typing import Any, Optional, Protocol


class Repository(Protocol):
    def insert_households(self, rows: list[dict[str, Any]]) -> list[dict[str, Any]]: ...

    def get_households(self, ids: Optional[list[str]] = None) -> list[dict[str, Any]]: ...

    def insert_predictions(self, rows: list[dict[str, Any]]) -> list[dict[str, Any]]: ...

    def get_predictions(self) -> list[dict[str, Any]]: ...

    def get_prediction_by_household(self, household_id: str) -> Optional[dict[str, Any]]: ...

    def get_visit_history(self) -> list[dict[str, Any]]: ...

    def get_user_by_email(self, email: str) -> Optional[dict[str, Any]]: ...


class SupabaseRepository:
    """Production repository backed by the Supabase Python client."""

    def __init__(self, client: Any):
        self._client = client

    def insert_households(self, rows: list[dict[str, Any]]) -> list[dict[str, Any]]:
        result = self._client.table("households").insert(rows).execute()
        return result.data or []

    def get_households(self, ids: Optional[list[str]] = None) -> list[dict[str, Any]]:
        query = self._client.table("households").select("*")
        if ids:
            query = query.in_("id", ids)
        result = query.execute()
        return result.data or []

    def insert_predictions(self, rows: list[dict[str, Any]]) -> list[dict[str, Any]]:
        result = self._client.table("predictions").insert(rows).execute()
        return result.data or []

    def get_predictions(self) -> list[dict[str, Any]]:
        result = self._client.table("predictions").select("*").execute()
        return result.data or []

    def get_prediction_by_household(self, household_id: str) -> Optional[dict[str, Any]]:
        result = (
            self._client.table("predictions")
            .select("*")
            .eq("household_id", household_id)
            .order("predicted_at", desc=True)
            .limit(1)
            .execute()
        )
        rows = result.data or []
        return rows[0] if rows else None

    def get_visit_history(self) -> list[dict[str, Any]]:
        result = self._client.table("visit_history").select("*").execute()
        return result.data or []

    def get_user_by_email(self, email: str) -> Optional[dict[str, Any]]:
        result = self._client.table("users").select("*").eq("email", email).limit(1).execute()
        rows = result.data or []
        return rows[0] if rows else None
