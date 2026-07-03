// Created: 2026-07-03 12:24:35
// Design Ref: mobile-web-app design doc #5.4 S-003M (optimization dashboard mobile container)
import { t, tv } from "../../../i18n";
import { downloadEarlyStopCsv } from "../../../services/api/optimization";
import { ApiError } from "../../../services/api/client";
import Heatmap from "../Heatmap";
import MarginalUtilityChart from "../MarginalUtilityChart";
import BudgetPanel from "../BudgetPanel";
import { useOptimization } from "../useOptimization";

export default function OptimizationPageMobile({ onLogout }: { onLogout: () => void }) {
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

  async function handleEarlyStopDownload() {
    try {
      await downloadEarlyStopCsv();
    } catch (err) {
      setErrorKey(err instanceof ApiError ? err.message : "error.generic");
    }
  }

  return (
    <div className="pb-4">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white px-4 py-3">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[15px] font-bold text-slate-800">{t("app.title")}</div>
            <div className="text-[11px] text-slate-400">{t("nav.optimization")}</div>
          </div>
          <button
            onClick={onLogout}
            className="rounded border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-600"
          >
            {t("app.logout")}
          </button>
        </div>
      </header>

      {errorKey && (
        <div className="mx-4 mt-3 rounded-[10px] border border-red-300 bg-red-50 px-3.5 py-3 text-[13px] text-red-800">
          {t(errorKey)}
        </div>
      )}

      {emptyState ? (
        <div className="mx-4 mt-4 rounded-[14px] border border-dashed border-slate-300 bg-white px-5 py-11 text-center text-sm text-slate-500">
          {t("optimization.empty")}
        </div>
      ) : (
        <div className="mt-3 space-y-3 px-4">
          {curve && <MarginalUtilityChart data={curve} />}
          {heatmap && <Heatmap cells={heatmap} />}
          <BudgetPanel
            budget={budget}
            onBudgetChange={setBudget}
            scenario={scenario}
            loading={budgetLoading}
            onSubmit={handleBudgetSubmit}
          />

          <div className="rounded-[14px] border border-slate-200 bg-white p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-[13.5px] font-bold text-slate-700">{t("optimization.earlyStopTitle")}</h3>
              <button
                onClick={handleEarlyStopDownload}
                disabled={earlyStop.length === 0}
                className="rounded border border-slate-300 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 disabled:opacity-50"
              >
                {t("optimization.earlyStopDownload")}
              </button>
            </div>
            {earlyStop.length === 0 ? (
              <p className="py-5 text-center text-sm text-slate-400">{t("optimization.earlyStopEmpty")}</p>
            ) : (
              <div className="space-y-2">
                {earlyStop.map((item) => (
                  <div key={item.household_id} className="rounded-[10px] border border-slate-100 bg-slate-50 p-3">
                    <div className="mb-1 flex items-center justify-between">
                      <span className="font-mono text-[11px] text-slate-500">{item.household_id}</span>
                      <span className="text-[12px] font-semibold text-red-600">
                        {t("prob.response")} {(item.prob_response * 100).toFixed(0)}%
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {tv(item.age_group)} - {tv(item.housing_type)} - {t("optimization.priorContacts")}{" "}
                      {item.prior_contact_history}
                    </div>
                    <div className="mt-1 text-[11px] text-slate-500">{t(item.reason)}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
