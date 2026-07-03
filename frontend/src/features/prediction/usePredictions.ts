// Created: 2026-07-03 12:19:17
// Design Ref: mobile-web-app design doc #5.3 Component List (usePredictions, shared by desktop and mobile)
import { useCallback, useMemo, useRef, useState } from "react";
import { ApiError } from "../../services/api/client";
import { downloadPredictionsCsv, generateSynthetic, predictBatch, uploadCsv } from "../../services/api/prediction";
import type { PredictionResult } from "../../types";

export type ProbField = "prob_response" | "prob_refuse" | "prob_absent" | "prob_unreachable";
export type ResponseFilter = "all" | "low" | "mid" | "high";

export const PROB_COLUMNS: { field: ProbField; labelKey: string }[] = [
  { field: "prob_response", labelKey: "prob.response" },
  { field: "prob_refuse", labelKey: "prob.refuse" },
  { field: "prob_absent", labelKey: "prob.absent" },
  { field: "prob_unreachable", labelKey: "prob.unreachable" },
];

export function usePredictions() {
  const [results, setResults] = useState<PredictionResult[]>([]);
  const [selected, setSelected] = useState<PredictionResult | null>(null);
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [sortField, setSortField] = useState<ProbField>("prob_response");
  const [sortAsc, setSortAsc] = useState(true);
  const [filter, setFilter] = useState<ResponseFilter>("all");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const runPrediction = useCallback(async (householdIds: string[]) => {
    const predictions = await predictBatch(householdIds);
    setResults(predictions);
    setSelected(null);
  }, []);

  async function handleSynthetic() {
    setErrorKey(null);
    setLoading(true);
    try {
      const households = await generateSynthetic(100);
      await runPrediction(households.map((h) => h.id));
    } catch (err) {
      setErrorKey(err instanceof ApiError ? err.message : "error.generic");
    } finally {
      setLoading(false);
    }
  }

  async function handleFileChange(files: FileList | null) {
    if (!files || files.length === 0) return;
    setErrorKey(null);
    setLoading(true);
    try {
      const households = await uploadCsv(files[0]);
      await runPrediction(households.map((h) => h.id));
    } catch (err) {
      setErrorKey(err instanceof ApiError ? err.message : "error.generic");
    } finally {
      setLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleDownload() {
    setErrorKey(null);
    try {
      await downloadPredictionsCsv();
    } catch (err) {
      setErrorKey(err instanceof ApiError ? err.message : "error.generic");
    }
  }

  function toggleSort(field: ProbField) {
    if (field === sortField) setSortAsc((prev) => !prev);
    else {
      setSortField(field);
      setSortAsc(true);
    }
  }

  const rows = useMemo(() => {
    let filtered = results;
    if (filter === "low") filtered = results.filter((r) => r.prob_response < 0.35);
    else if (filter === "mid") filtered = results.filter((r) => r.prob_response >= 0.35 && r.prob_response < 0.65);
    else if (filter === "high") filtered = results.filter((r) => r.prob_response >= 0.65);
    return [...filtered].sort((a, b) => (sortAsc ? a[sortField] - b[sortField] : b[sortField] - a[sortField]));
  }, [results, sortField, sortAsc, filter]);

  return {
    results,
    rows,
    selected,
    setSelected,
    errorKey,
    loading,
    sortField,
    sortAsc,
    filter,
    setFilter,
    toggleSort,
    fileInputRef,
    handleSynthetic,
    handleFileChange,
    handleDownload,
  };
}
