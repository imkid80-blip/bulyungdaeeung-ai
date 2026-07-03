// Created: 2026-07-03 12:19:55
// Design Ref: mobile-web-app design doc #9.4 (PredictionTable refactored to controlled props via usePredictions)
import { t } from "../../i18n";
import type { PredictionResult } from "../../types";
import { PROB_COLUMNS, ProbField, ResponseFilter } from "./usePredictions";

interface Props {
  rows: PredictionResult[];
  selectedId: string | null;
  onSelect: (row: PredictionResult) => void;
  sortField: ProbField;
  sortAsc: boolean;
  onToggleSort: (field: ProbField) => void;
  filter: ResponseFilter;
  onFilterChange: (filter: ResponseFilter) => void;
}

export default function PredictionTable({
  rows,
  selectedId,
  onSelect,
  sortField,
  sortAsc,
  onToggleSort,
  filter,
  onFilterChange,
}: Props) {
  return (
    <div className="rounded border border-slate-200 bg-white">
      <div className="flex items-center gap-2 border-b border-slate-200 px-4 py-2 text-sm">
        <label htmlFor="prob-filter" className="text-slate-600">
          {t("prediction.filterLabel")}
        </label>
        <select
          id="prob-filter"
          value={filter}
          onChange={(e) => onFilterChange(e.target.value as ResponseFilter)}
          className="rounded border border-slate-300 px-2 py-1 text-sm"
        >
          <option value="all">{t("prediction.filterAll")}</option>
          <option value="low">{t("prediction.filterLow")}</option>
          <option value="mid">{t("prediction.filterMid")}</option>
          <option value="high">{t("prediction.filterHigh")}</option>
        </select>
        <span className="ml-auto text-xs text-slate-400">{t("prediction.sortHint")}</span>
      </div>
      <div className="max-h-[480px] overflow-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-slate-50 text-left text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-2">{t("prediction.householdId")}</th>
              {PROB_COLUMNS.map((col) => (
                <th
                  key={col.field}
                  onClick={() => onToggleSort(col.field)}
                  className="cursor-pointer px-4 py-2 hover:text-slate-800"
                >
                  {t(col.labelKey)}
                  {sortField === col.field ? (sortAsc ? " ↑" : " ↓") : ""}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.household_id}
                onClick={() => onSelect(row)}
                className={`cursor-pointer border-t border-slate-100 hover:bg-blue-50 ${
                  row.household_id === selectedId ? "bg-blue-100" : ""
                }`}
              >
                <td className="px-4 py-2 font-mono text-xs">{row.household_id}</td>
                {PROB_COLUMNS.map((col) => (
                  <td key={col.field} className="px-4 py-2">
                    {(row[col.field] * 100).toFixed(1)}%
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
