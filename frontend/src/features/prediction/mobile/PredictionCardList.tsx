// Created: 2026-07-03 12:22:26
// Design Ref: mobile-web-app design doc #5.4 S-002M (prediction card list)
import { t } from "../../../i18n";
import type { PredictionResult } from "../../../types";
import { PROB_COLUMNS } from "../usePredictions";

const CLASS_STYLE: Record<string, { text: string; bg: string; bar: string; labelKey: string }> = {
  prob_response: { text: "text-blue-700", bg: "bg-blue-50", bar: "bg-blue-600", labelKey: "class.response" },
  prob_refuse: { text: "text-red-700", bg: "bg-red-50", bar: "bg-red-600", labelKey: "class.refuse" },
  prob_absent: { text: "text-amber-700", bg: "bg-amber-50", bar: "bg-amber-600", labelKey: "class.absent" },
  prob_unreachable: { text: "text-slate-600", bg: "bg-slate-100", bar: "bg-slate-500", labelKey: "class.unreachable" },
};

function topClassField(row: PredictionResult) {
  return PROB_COLUMNS.reduce((best, cur) => (row[cur.field] > row[best.field] ? cur : best)).field;
}

interface Props {
  rows: PredictionResult[];
  selectedId: string | null;
  onSelect: (row: PredictionResult) => void;
}

export default function PredictionCardList({ rows, selectedId, onSelect }: Props) {
  return (
    <div className="space-y-2.5 px-4 pb-4">
      {rows.map((row) => {
        const top = topClassField(row);
        const topStyle = CLASS_STYLE[top];
        const selected = row.household_id === selectedId;
        return (
          <button
            key={row.household_id}
            onClick={() => onSelect(row)}
            className={`w-full rounded-[14px] border bg-white p-3.5 text-left ${
              selected ? "border-[1.5px] border-blue-600" : "border-slate-200"
            }`}
          >
            <div className="mb-2 flex items-center justify-between">
              <span className="font-mono text-[11.5px] text-slate-500">{row.household_id}</span>
              <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${topStyle.bg} ${topStyle.text}`}>
                {t(topStyle.labelKey)}
              </span>
            </div>
            <div className="space-y-1">
              {PROB_COLUMNS.map((col) => {
                const style = CLASS_STYLE[col.field];
                const isTop = col.field === top;
                return (
                  <div key={col.field} className="flex items-center gap-2 text-xs">
                    <span className="w-[46px] shrink-0 text-slate-500">{t(style.labelKey)}</span>
                    <div className="h-1.5 flex-1 rounded bg-slate-100">
                      <div
                        className={`h-1.5 rounded ${isTop ? style.bar : "bg-slate-300"}`}
                        style={{ width: `${row[col.field] * 100}%` }}
                      />
                    </div>
                    <span className="w-[38px] shrink-0 text-right text-slate-600">
                      {(row[col.field] * 100).toFixed(1)}%
                    </span>
                  </div>
                );
              })}
            </div>
          </button>
        );
      })}
    </div>
  );
}
