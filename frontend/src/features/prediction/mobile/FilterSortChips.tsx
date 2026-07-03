// Created: 2026-07-03 12:22:10
// Design Ref: mobile-web-app design doc #5.4 S-002M (filter/sort horizontal-scroll chips)
import { t } from "../../../i18n";
import { PROB_COLUMNS, ProbField, ResponseFilter } from "../usePredictions";

const FILTERS: { value: ResponseFilter; labelKey: string }[] = [
  { value: "all", labelKey: "prediction.filterAll" },
  { value: "low", labelKey: "prediction.filterLow" },
  { value: "mid", labelKey: "prediction.filterMid" },
  { value: "high", labelKey: "prediction.filterHigh" },
];

interface Props {
  filter: ResponseFilter;
  onFilterChange: (filter: ResponseFilter) => void;
  sortField: ProbField;
  sortAsc: boolean;
  onToggleSort: (field: ProbField) => void;
}

export default function FilterSortChips({ filter, onFilterChange, sortField, sortAsc, onToggleSort }: Props) {
  return (
    <div className="space-y-2 px-4">
      <div className="flex gap-2 overflow-x-auto pb-1">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => onFilterChange(f.value)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium ${
              filter === f.value ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-500"
            }`}
          >
            {t(f.labelKey)}
          </button>
        ))}
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {PROB_COLUMNS.map((col) => {
          const active = sortField === col.field;
          return (
            <button
              key={col.field}
              onClick={() => onToggleSort(col.field)}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium ${
                active ? "border-blue-600 bg-blue-50 text-blue-700" : "border-slate-200 bg-white text-slate-500"
              }`}
            >
              {t(col.labelKey)}
              {active ? (sortAsc ? " ^" : " v") : ""}
            </button>
          );
        })}
      </div>
    </div>
  );
}
