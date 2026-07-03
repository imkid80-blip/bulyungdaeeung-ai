# Design Ref: docs/02-design/features/bulyungdaeeung.design.md #2.1 (FastAPI on Railway)
# Plan SC: deploy time <= 3 min (Railway auto-deploy from this Dockerfile)
FROM python:3.11-slim

WORKDIR /app

COPY backend/requirements.txt backend/requirements.txt
RUN pip install --no-cache-dir -r backend/requirements.txt

COPY backend/ backend/
COPY data/ data/

# Reproducible build: regenerate synthetic data and train the model with the
# fixed seed so the artifact matches the interpreter/library versions in this
# image (avoids joblib pickle incompatibility across Python versions).
ENV RANDOM_SEED=42
RUN python data/generator/synthetic_generator.py --households 10000 --visits 30000 \
    && python -m backend.app.ml.train

EXPOSE 8000
CMD ["sh", "-c", "uvicorn backend.app.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
