// Created: 2026-07-02 15:55:35
// Design Ref: docs/02-design/features/bulyungdaeeung.design.md #4.1 (optimization endpoints)
import type { BudgetScenario, EarlyStopItem, HeatmapCell, MarginalUtilityPoint } from "../../types";
import { apiDownloadCsv, apiFetch, apiFetchJson } from "./client";

export async function getMarginalUtility(): Promise<MarginalUtilityPoint[]> {
  const res = await apiFetch<{ data: MarginalUtilityPoint[] }>("/api/optimization/marginal-utility");
  return res.data;
}

export async function getHeatmap(): Promise<HeatmapCell[]> {
  const res = await apiFetch<{ data: HeatmapCell[] }>("/api/optimization/heatmap");
  return res.data;
}

export async function getBudgetScenario(budgetPerHousehold: number): Promise<BudgetScenario> {
  const res = await apiFetchJson<{ data: BudgetScenario }>("/api/optimization/budget-scenario", "POST", {
    budget_per_household: budgetPerHousehold,
  });
  return res.data;
}

export async function getEarlyStopList(): Promise<EarlyStopItem[]> {
  const res = await apiFetch<{ data: EarlyStopItem[] }>("/api/optimization/early-stop-list");
  return res.data;
}

export async function downloadEarlyStopCsv(): Promise<void> {
  await apiDownloadCsv("/api/optimization/early-stop-list/export", "early-stop-list.csv");
}
