// Created: 2026-07-03 12:21:16
// Design Ref: mobile-web-app design doc #9.4 (BudgetPanel refactored to controlled props via useOptimization)
import { FormEvent } from "react";
import { t } from "../../i18n";
import type { BudgetScenario } from "../../types";

interface Props {
  budget: string;
  onBudgetChange: (value: string) => void;
  scenario: BudgetScenario | null;
  loading: boolean;
  onSubmit: (e: FormEvent) => void;
}

export default function BudgetPanel({ budget, onBudgetChange, scenario, loading, onSubmit }: Props) {
  return (
    <div className="rounded border border-slate-200 bg-white p-4">
      <h3 className="mb-3 text-sm font-bold text-slate-700">{t("optimization.budgetTitle")}</h3>
      <form onSubmit={onSubmit} className="flex items-end gap-3">
        <div className="flex-1">
          <label htmlFor="budget" className="mb-1 block text-xs text-slate-500">
            {t("optimization.budgetLabel")}
          </label>
          <input
            id="budget"
            type="number"
            min={1}
            value={budget}
            onChange={(e) => onBudgetChange(e.target.value)}
            className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="rounded bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {t("optimization.budgetApply")}
        </button>
      </form>

      {scenario && (
        <div className="mt-4 grid grid-cols-3 gap-3 text-center">
          <div className="rounded bg-blue-50 p-3">
            <div className="text-xs text-slate-500">{t("optimization.recommendedVisits")}</div>
            <div className="text-2xl font-bold text-blue-700">{scenario.recommended_visit_count}</div>
          </div>
          <div className="rounded bg-emerald-50 p-3">
            <div className="text-xs text-slate-500">{t("optimization.expectedRate")}</div>
            <div className="text-2xl font-bold text-emerald-700">
              {(scenario.expected_response_rate * 100).toFixed(1)}%
            </div>
          </div>
          <div className="rounded bg-amber-50 p-3">
            <div className="text-xs text-slate-500">{t("optimization.expectedCost")}</div>
            <div className="text-2xl font-bold text-amber-700">
              {Math.round(scenario.total_expected_cost).toLocaleString()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
