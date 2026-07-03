// Created: 2026-07-02 15:54:49
// Design Ref: docs/02-design/features/bulyungdaeeung.design.md #4.1 (households/predictions endpoints)
import type { Household, PredictionDetail, PredictionResult } from "../../types";
import { apiDownloadCsv, apiFetch, apiFetchJson } from "./client";

export async function generateSynthetic(count = 100): Promise<Household[]> {
  const res = await apiFetchJson<{ data: Household[] }>("/api/households/synthetic", "POST", { count });
  return res.data;
}

export async function uploadCsv(file: File): Promise<Household[]> {
  const form = new FormData();
  form.append("file", file);
  const res = await apiFetch<{ data: Household[] }>("/api/households/upload", {
    method: "POST",
    body: form,
  });
  return res.data;
}

export async function predictBatch(householdIds: string[]): Promise<PredictionResult[]> {
  const res = await apiFetchJson<{ data: PredictionResult[] }>("/api/predictions/batch", "POST", {
    household_ids: householdIds,
  });
  return res.data;
}

export async function listPredictions(): Promise<PredictionResult[]> {
  const res = await apiFetch<{ data: PredictionResult[] }>("/api/predictions");
  return res.data;
}

export async function getPredictionDetail(householdId: string): Promise<PredictionDetail> {
  const res = await apiFetch<{ data: PredictionDetail }>(`/api/predictions/${householdId}`);
  return res.data;
}

export async function downloadPredictionsCsv(): Promise<void> {
  await apiDownloadCsv("/api/predictions/export", "predictions.csv");
}
