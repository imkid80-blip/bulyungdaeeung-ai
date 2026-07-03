// Created: 2026-07-03 12:19:26
// Design Ref: mobile-web-app design doc #5.3 Component List (useOptimization, shared by desktop and mobile)
import { FormEvent, useEffect, useState } from "react";
import { ApiError } from "../../services/api/client";
import { getBudgetScenario, getEarlyStopList, getHeatmap, getMarginalUtility } from "../../services/api/optimization";
import type { BudgetScenario, EarlyStopItem, HeatmapCell, MarginalUtilityPoint } from "../../types";

export function useOptimization() {
  const [curve, setCurve] = useState<MarginalUtilityPoint[] | null>(null);
  const [heatmap, setHeatmap] = useState<HeatmapCell[] | null>(null);
  const [earlyStop, setEarlyStop] = useState<EarlyStopItem[]>([]);
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const [emptyState, setEmptyState] = useState(false);
  const [budget, setBudget] = useState("50000");
  const [scenario, setScenario] = useState<BudgetScenario | null>(null);
  const [budgetLoading, setBudgetLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [curveData, heatmapData] = await Promise.all([getMarginalUtility(), getHeatmap()]);
        if (cancelled) return;
        setCurve(curveData);
        setHeatmap(heatmapData);
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 404) setEmptyState(true);
        else setErrorKey(err instanceof ApiError ? err.message : "error.generic");
        return;
      }
      try {
        const items = await getEarlyStopList();
        if (!cancelled) setEarlyStop(items);
      } catch (err) {
        if (!cancelled && err instanceof ApiError && err.status !== 404) {
          setErrorKey(err.message);
        }
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleBudgetSubmit(e: FormEvent) {
    e.preventDefault();
    const value = Number(budget);
    if (!Number.isFinite(value) || value <= 0) {
      setErrorKey("VALIDATION_FAILED");
      return;
    }
    setBudgetLoading(true);
    try {
      setScenario(await getBudgetScenario(value));
    } catch (err) {
      setErrorKey(err instanceof ApiError ? err.message : "error.generic");
    } finally {
      setBudgetLoading(false);
    }
  }

  return {
    curve,
    heatmap,
    earlyStop,
    errorKey,
    setErrorKey,
    emptyState,
    budget,
    setBudget,
    scenario,
    budgetLoading,
    handleBudgetSubmit,
  };
}
