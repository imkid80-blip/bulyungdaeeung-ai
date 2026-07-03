// Created: 2026-07-03 12:22:51
// Design Ref: mobile-web-app design doc #5.4 S-002M (prediction detail bottom sheet)
import { t, tf, tv } from "../../../i18n";
import type { PredictionResult } from "../../../types";
import { PROB_COLUMNS } from "../usePredictions";

const CLASS_STYLE: Record<string, { text: string; bar: string; labelKey: string }> = {
  prob_response: { text: "text-blue-700", bar: "bg-blue-600", labelKey: "class.response" },
  prob_refuse: { text: "text-red-700", bar: "bg-red-600", labelKey: "class.refuse" },
  prob_absent: { text: "text-amber-700", bar: "bg-amber-600", labelKey: "class.absent" },
  prob_unreachable: { text: "text-slate-600", bar: "bg-slate-500", labelKey: "class.unreachable" },
};

interface Props {
  prediction: PredictionResult;
  onClose: () => void;
}

export default function PredictionDetailSheet({ prediction, onClose }: Props) {
  const scriptKey = prediction.recommended_script_key ?? prediction.recommended_script ?? "";
  const topField = PROB_COLUMNS.reduce((best, cur) =>
    prediction[cur.field] > prediction[best.field] ? cur : best,
  ).field;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end bg-slate-900/50 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="max-h-[82vh] w-full overflow-auto rounded-t-[20px] bg-white p-5 animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800">{t("prediction.detailTitle")}</h3>
            <p className="font-mono text-xs text-slate-500">{prediction.household_id}</p>
          </div>
          <button
            onClick={onClose}
            aria-label="close"
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100"
          >
            <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth={2} strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div className="mb-4 space-y-1.5">
          {PROB_COLUMNS.map((col) => {
            const style = CLASS_STYLE[col.field];
            const isTop = col.field === topField;
            return (
              <div key={col.field} className="flex items-center gap-2 text-[13px]">
                <span className={`w-[72px] shrink-0 ${isTop ? `font-bold ${style.text}` : "text-slate-600"}`}>
                  {t(style.labelKey)}
                </span>
                <div className="h-2 flex-1 rounded bg-slate-100">
                  <div
                    className={`h-2 rounded ${isTop ? style.bar : "bg-slate-300"}`}
                    style={{ width: `${prediction[col.field] * 100}%` }}
                  />
                </div>
                <span className="w-[38px] shrink-0 text-right text-xs text-slate-600">
                  {(prediction[col.field] * 100).toFixed(1)}%
                </span>
              </div>
            );
          })}
        </div>

        <div className="mb-4">
          <h4 className="mb-2 text-[11px] font-bold uppercase text-slate-400">{t("prediction.top3")}</h4>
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
          <div className="mb-4 text-[11.5px] text-slate-500">
            {tf("age_group")}: {tv(prediction.age_group)} / {tf("housing_type")}: {tv(prediction.housing_type)} /{" "}
            {tf("visit_time_slot")}: {tv(prediction.visit_time_slot)}
          </div>
        )}

        <div>
          <h4 className="mb-1 text-[11px] font-bold uppercase text-slate-400">{t("prediction.script")}</h4>
          <p className="rounded-[10px] bg-amber-50 p-3.5 text-[13.5px] leading-[1.6] text-slate-700">
            {t(scriptKey)}
          </p>
        </div>
      </div>
    </div>
  );
}
