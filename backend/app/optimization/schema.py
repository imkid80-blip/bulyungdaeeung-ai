# Created: 2026-07-02 15:22:06
# Design Ref: docs/02-design/features/bulyungdaeeung.design.md #4.2 POST /api/optimization/budget-scenario
from __future__ import annotations

from pydantic import BaseModel, Field


class BudgetScenarioRequest(BaseModel):
    budget_per_household: float = Field(gt=0)
