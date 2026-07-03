# Created: 2026-07-02 15:23:11
# Design Ref: docs/02-design/features/bulyungdaeeung.design.md #2.1 Component Diagram
# Plan SC: FastAPI backend on Railway, Swagger docs auto-generated (Phase 2 completion criteria)
"""FastAPI application entrypoint.

Run locally:
    .venv/Scripts/python.exe -m uvicorn backend.app.main:app --reload --port 8000
Swagger UI: http://localhost:8000/docs
"""

from __future__ import annotations

import os
import sys

# Ensure project root is importable when launched as `uvicorn backend.app.main:app`
# from a different working directory (e.g. Railway buildpack).
_PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
if _PROJECT_ROOT not in sys.path:
    sys.path.insert(0, _PROJECT_ROOT)

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.app.auth.router import router as auth_router
from backend.app.core.errors import register_exception_handlers
from backend.app.optimization.router import router as optimization_router
from backend.app.prediction.router import router as prediction_router


def create_app() -> FastAPI:
    app = FastAPI(
        title="Survey Non-compliance Response AI API",
        description=(
            "Predicts non-compliance type (response/refuse/absent/unreachable) for "
            "door-to-door survey households and optimizes re-contact strategy."
        ),
        version="0.1.0",
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=[
            "http://localhost:5173",  # Vite dev server
            "http://localhost:3000",
            os.environ.get("FRONTEND_ORIGIN", "https://localhost"),
        ],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    register_exception_handlers(app)

    app.include_router(auth_router, prefix="/api")
    app.include_router(prediction_router, prefix="/api")
    app.include_router(optimization_router, prefix="/api")

    @app.get("/health")
    def health():
        return {"status": "ok"}

    return app


app = create_app()
