// Created: 2026-07-03 12:23:16
// Design Ref: mobile-web-app design doc #5.4 S-002M (prediction page mobile container)
import { t } from "../../../i18n";
import { usePredictions } from "../usePredictions";
import FilterSortChips from "./FilterSortChips";
import PredictionCardList from "./PredictionCardList";
import PredictionDetailSheet from "./PredictionDetailSheet";

export default function PredictionPageMobile({ onLogout }: { onLogout: () => void }) {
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
    <div className="pb-4">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white px-4 py-3">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[15px] font-bold text-slate-800">{t("app.title")}</div>
            <div className="text-[11px] text-slate-400">{t("nav.prediction")}</div>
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

      <div className="mt-3 px-4">
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          className="hidden"
          onChange={(e) => handleFileChange(e.target.files)}
        />
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={loading}
            className="rounded-[10px] bg-blue-600 py-3 text-[13px] font-semibold text-white disabled:opacity-50"
          >
            {t("prediction.uploadCsv")}
          </button>
          <button
            onClick={handleSynthetic}
            disabled={loading}
            className="rounded-[10px] bg-emerald-600 py-3 text-[13px] font-semibold text-white disabled:opacity-50"
          >
            {t("prediction.generateSynthetic")}
          </button>
        </div>
        <button
          onClick={handleDownload}
          disabled={loading || results.length === 0}
          className="mt-2 w-full rounded-[10px] border border-slate-300 py-2.5 text-[13px] font-semibold text-slate-700 disabled:border-slate-200 disabled:text-slate-300"
        >
          {t("prediction.download")}
        </button>
      </div>

      {results.length === 0 && !loading ? (
        <div className="mx-4 mt-4 rounded-[14px] border border-dashed border-slate-300 bg-white px-5 py-11 text-center text-sm text-slate-500">
          {t("prediction.empty")}
        </div>
      ) : (
        <>
          <div className="mt-3">
            <FilterSortChips
              filter={filter}
              onFilterChange={setFilter}
              sortField={sortField}
              sortAsc={sortAsc}
              onToggleSort={toggleSort}
            />
          </div>
          <p className="px-4 py-2 text-[11.5px] text-slate-400">
            {rows.length} - {t("prediction.selectRow")}
          </p>
          <PredictionCardList rows={rows} selectedId={selected?.household_id ?? null} onSelect={setSelected} />
        </>
      )}

      {selected && <PredictionDetailSheet prediction={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
