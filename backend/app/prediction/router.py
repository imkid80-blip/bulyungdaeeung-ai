# Created: 2026-07-02 15:21:51
# Design Ref: docs/02-design/features/bulyungdaeeung.design.md #4.1 Endpoint List (households/predictions)
from __future__ import annotations

from fastapi import APIRouter, Depends, UploadFile
from fastapi.responses import PlainTextResponse

from backend.app.core.config import settings
from backend.app.core.deps import get_current_user_email
from backend.app.db.client import get_repository
from backend.app.db.repository import Repository
from backend.app.prediction import service
from backend.app.prediction.schema import PredictBatchRequest, SyntheticRequest

router = APIRouter(dependencies=[Depends(get_current_user_email)])


@router.post("/households/synthetic", status_code=201)
def create_synthetic_households(
    body: SyntheticRequest = SyntheticRequest(),
    repo: Repository = Depends(get_repository),
):
    rows = service.generate_synthetic_households(repo, body.count, settings.random_seed)
    return {"data": rows}


@router.post("/households/upload", status_code=201)
async def upload_households(file: UploadFile, repo: Repository = Depends(get_repository)):
    content = await file.read()
    rows = service.upload_households_csv(repo, content)
    return {"data": rows}


@router.post("/predictions/batch")
def predict_batch(body: PredictBatchRequest, repo: Repository = Depends(get_repository)):
    results = service.predict_and_store(repo, body.household_ids)
    return {"data": results}


@router.get("/predictions/export", response_class=PlainTextResponse)
def export_predictions(repo: Repository = Depends(get_repository)):
    csv_text = service.export_predictions_csv(repo)
    return PlainTextResponse(content=csv_text, media_type="text/csv")


@router.get("/predictions")
def list_predictions(repo: Repository = Depends(get_repository)):
    return {"data": service.list_predictions(repo)}


@router.get("/predictions/{household_id}")
def prediction_detail(household_id: str, repo: Repository = Depends(get_repository)):
    return {"data": service.get_prediction_detail(repo, household_id)}
