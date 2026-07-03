// Created: 2026-07-02 16:10:48
// Design Ref: docs/02-design/features/bulyungdaeeung.design.md #5.4 S-003 (early-stop list + CSV download)
import { t, tv } from "../../i18n";
import { ApiError } from "../../services/api/client";
import { downloadEarlyStopCsv } from "../../services/api/optimization";
import type { EarlyStopItem } from "../../types";

interface Props {
  items: EarlyStopItem[];
  onError: (key: string) => void;
}

export default function EarlyStopList({ items, onError }: Props) {
  async function handleDownload() {
    try {
      await downloadEarlyStopCsv();
    } catch (err) {
      onError(err instanceof ApiError ? err.message : "error.generic");
    }
  }

  return (
    <div className="rounded border border-slate-200 bg-white p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-700">{t("optimization.earlyStopTitle")}</h3>
        <button
          onClick={handleDownload}
          disabled={items.length === 0}
          className="rounded border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          {t("optimization.earlyStopDownload")}
        </button>
      </div>

      {items.length === 0 ? (
        <p className="py-6 text-center text-sm text-slate-400">{t("optimization.earlyStopEmpty")}</p>
      ) : (
        <div className="max-h-72 overflow-auto">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-slate-50 text-left text-xs uppercase text-slate-500">
              <tr>
                <th className="px-3 py-2">{t("prediction.householdId")}</th>
                <th className="px-3 py-2">{t("prob.response")}</th>
                <th className="px-3 py-2">{t("optimization.priorContacts")}</th>
                <th className="px-3 py-2">{t("feature.age_group")}</th>
                <th className="px-3 py-2">{t("feature.housing_type")}</th>
                <th className="px-3 py-2">{t("optimization.reasonLabel")}</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.household_id} className="border-t border-slate-100">
                  <td className="px-3 py-2 font-mono text-xs">{item.household_id}</td>
                  <td className="px-3 py-2 text-red-600">{(item.prob_response * 100).toFixed(1)}%</td>
                  <td className="px-3 py-2">{item.prior_contact_history}</td>
                  <td className="px-3 py-2">{tv(item.age_group)}</td>
                  <td className="px-3 py-2">{tv(item.housing_type)}</td>
                  <td className="px-3 py-2 text-xs text-slate-500">{t(item.reason)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
