// Created: 2026-07-03 12:21:24
// Design Ref: mobile-web-app design doc #9.4 (OptimizationPage refactored to use shared useOptimization hook)
import ErrorBanner from "../../components/ErrorBanner";
import { t } from "../../i18n";
import BudgetPanel from "./BudgetPanel";
import EarlyStopList from "./EarlyStopList";
import Heatmap from "./Heatmap";
import MarginalUtilityChart from "./MarginalUtilityChart";
import { useOptimization } from "./useOptimization";

export default function OptimizationPage() {
  const {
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
  } = useOptimization();

  if (emptyState) {
    return (
      <div className="rounded border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
        {t("optimization.empty")}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <ErrorBanner messageKey={errorKey} />
      {curve && <MarginalUtilityChart data={curve} />}
      <div className="grid gap-4 lg:grid-cols-2">
        {heatmap && <Heatmap cells={heatmap} />}
        <BudgetPanel
          budget={budget}
          onBudgetChange={setBudget}
          scenario={scenario}
          loading={budgetLoading}
          onSubmit={handleBudgetSubmit}
        />
      </div>
      <EarlyStopList items={earlyStop} onError={setErrorKey} />
    </div>
  );
}
