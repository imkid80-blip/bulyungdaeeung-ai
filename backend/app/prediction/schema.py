# Created: 2026-07-02 15:21:11
# Design Ref: docs/02-design/features/bulyungdaeeung.design.md #4.1 Endpoint List (predictions)
from __future__ import annotations

from typing import List

from pydantic import BaseModel, Field


class SyntheticRequest(BaseModel):
    count: int = Field(default=100, ge=1, le=1000)


class PredictBatchRequest(BaseModel):
    household_ids: List[str] = Field(min_length=1)
