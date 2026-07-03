// Created: 2026-07-03 12:21:07
// Design Ref: mobile-web-app design doc #9.4 (PredictionPage refactored to use shared usePredictions hook)
import ErrorBanner from "../../components/ErrorBanner";
import { t } from "../../i18n";
import DetailPanel from "./DetailPanel";
import PredictionTable from "./PredictionTable";
import { usePredictions } from "./usePredictions";

export default function PredictionPage() {
  const {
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
  } = usePredictions();

  return (
    <div>
      <ErrorBanner messageKey={errorKey} />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          className="hidden"
          onChange={(e) => handleFileChange(e.target.files)}
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={loading}
          className="rounded bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {t("prediction.uploadCsv")}
        </button>
        <button
          onClick={handleSynthetic}
          disabled={loading}
          className="rounded bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
        >
          {t("prediction.generateSynthetic")}
        </button>
        <button
          onClick={handleDownload}
          disabled={loading || results.length === 0}
          className="rounded border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          {t("prediction.download")}
        </button>
        {loading && <span className="text-sm text-slate-500">{t("prediction.loading")}</span>}
      </div>

      {results.length === 0 && !loading ? (
        <div className="rounded border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
          {t("prediction.empty")}
        </div>
      ) : (
        <div className="flex gap-4">
          <div className="min-w-0 flex-1">
            <PredictionTable
              rows={rows}
              selectedId={selected?.household_id ?? null}
              onSelect={setSelected}
              sortField={sortField}
              sortAsc={sortAsc}
              onToggleSort={toggleSort}
              filter={filter}
              onFilterChange={setFilter}
            />
          </div>
          <div className="w-80 shrink-0">
            <DetailPanel prediction={selected} />
          </div>
        </div>
      )}
    </div>
  );
}
