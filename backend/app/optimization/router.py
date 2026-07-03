# Created: 2026-07-02 15:22:47
# Design Ref: docs/02-design/features/bulyungdaeeung.design.md #4.1 optimization endpoints
from __future__ import annotations

from fastapi import APIRouter, Depends
from fastapi.responses import PlainTextResponse

from backend.app.core.deps import get_current_user_email
from backend.app.db.client import get_repository
from backend.app.db.repository import Repository
from backend.app.optimization import service
from backend.app.optimization.schema import BudgetScenarioRequest

router = APIRouter(prefix="/optimization", dependencies=[Depends(get_current_user_email)])


@router.get("/marginal-utility")
def marginal_utility(repo: Repository = Depends(get_repository)):
    return {"data": service.compute_marginal_utility(repo)}


@router.get("/heatmap")
def heatmap(repo: Repository = Depends(get_repository)):
    return {"data": service.compute_heatmap(repo)}


@router.post("/budget-scenario")
def budget_scenario(body: BudgetScenarioRequest, repo: Repository = Depends(get_repository)):
    return {"data": service.compute_budget_scenario(repo, body.budget_per_household)}


@router.get("/early-stop-list/export", response_class=PlainTextResponse)
def export_early_stop(repo: Repository = Depends(get_repository)):
    csv_text = service.export_early_stop_csv(repo)
    return PlainTextResponse(content=csv_text, media_type="text/csv")


@router.get("/early-stop-list")
def early_stop_list(repo: Repository = Depends(get_repository)):
    return {"data": service.compute_early_stop_list(repo)}
