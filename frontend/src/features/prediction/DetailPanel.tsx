// Created: 2026-07-02 16:07:57
// Design Ref: docs/02-design/features/bulyungdaeeung.design.md #5.4 S-002 (detail panel: top-3 + script)
import { t, tf, tv } from "../../i18n";
import type { PredictionResult } from "../../types";

const CLASS_FIELDS = [
  { field: "prob_response", labelKey: "class.response" },
  { field: "prob_refuse", labelKey: "class.refuse" },
  { field: "prob_absent", labelKey: "class.absent" },
  { field: "prob_unreachable", labelKey: "class.unreachable" },
] as const;

export default function DetailPanel({ prediction }: { prediction: PredictionResult | null }) {
  if (!prediction) {
    return (
      <div className="rounded border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-400">
        {t("prediction.selectRow")}
      </div>
    );
  }

  const scriptKey = prediction.recommended_script_key ?? prediction.recommended_script ?? "";
  const topClass = CLASS_FIELDS.reduce((best, cur) =>
    prediction[cur.field] > prediction[best.field] ? cur : best,
  );

  return (
    <div className="space-y-4 rounded border border-slate-200 bg-white p-4">
      <div>
        <h3 className="text-sm font-bold text-slate-700">{t("prediction.detailTitle")}</h3>
        <p className="mt-1 font-mono text-xs text-slate-500">{prediction.household_id}</p>
      </div>

      <div className="space-y-1">
        {CLASS_FIELDS.map(({ field, labelKey }) => (
          <div key={field} className="flex items-center gap-2 text-sm">
            <span className={`w-20 ${field === topClass.field ? "font-bold text-blue-700" : "text-slate-600"}`}>
              {t(labelKey)}
            </span>
            <div className="h-2 flex-1 rounded bg-slate-100">
              <div
                className={`h-2 rounded ${field === topClass.field ? "bg-blue-600" : "bg-slate-300"}`}
                style={{ width: `${prediction[field] * 100}%` }}
              />
            </div>
            <span className="w-14 text-right text-xs text-slate-600">
              {(prediction[field] * 100).toFixed(1)}%
            </span>
          </div>
        ))}
      </div>

      <div>
        <h4 className="mb-2 text-xs font-semibold uppercase text-slate-500">{t("prediction.top3")}</h4>
        <ol className="space-y-1">
          {prediction.top3_features.map((f, idx) => (
            <li key={f.feature} className="flex justify-between text-sm">
              <span className="text-slate-700">
                {idx + 1}. {tf(f.feature)}
              </span>
              <span className="text-slate-500">{(f.importance * 100).toFixed(1)}%</span>
            </li>
          ))}
        </ol>
      </div>

      {prediction.age_group && (
        <div className="text-xs text-slate-500">
          {tf("age_group")}: {tv(prediction.age_group)} / {tf("housing_type")}: {tv(prediction.housing_type)} /{" "}
          {tf("visit_time_slot")}: {tv(prediction.visit_time_slot)}
        </div>
      )}

      <div>
        <h4 className="mb-1 text-xs font-semibold uppercase text-slate-500">{t("prediction.script")}</h4>
        <p className="rounded bg-amber-50 p-3 text-sm leading-relaxed text-slate-700">{t(scriptKey)}</p>
      </div>
    </div>
  );
}
