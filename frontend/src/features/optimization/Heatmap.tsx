// Created: 2026-07-02 16:09:21
// Design Ref: docs/02-design/features/bulyungdaeeung.design.md #5.4 S-003 (interval x time-slot heatmap)
import { t, tv } from "../../i18n";
import type { HeatmapCell } from "../../types";

const INTERVALS = [1, 3, 7, 14];
const TIME_SLOTS = ["morning", "evening", "mixed"];

function cellColor(rate: number, maxRate: number): string {
  if (maxRate <= 0) return "rgb(241,245,249)";
  const intensity = Math.min(rate / maxRate, 1);
  // white -> blue scale
  const light = 246 - Math.round(intensity * 160);
  return `rgb(${light - 30},${light},246)`;
}

export default function Heatmap({ cells }: { cells: HeatmapCell[] }) {
  const byKey = new Map(cells.map((c) => [`${c.interval_days}:${c.time_slot}`, c]));
  const maxRate = Math.max(...cells.map((c) => c.response_rate), 0);

  return (
    <div className="rounded border border-slate-200 bg-white p-4">
      <h3 className="mb-3 text-sm font-bold text-slate-700">{t("optimization.heatmapTitle")}</h3>
      <table className="w-full text-center text-sm">
        <thead>
          <tr>
            <th className="p-2 text-left text-xs text-slate-500">{t("optimization.intervalDays")}</th>
            {TIME_SLOTS.map((slot) => (
              <th key={slot} className="p-2 text-xs text-slate-500">
                {tv(slot)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {INTERVALS.map((interval) => (
            <tr key={interval}>
              <td className="p-2 text-left text-sm font-medium text-slate-600">{interval}</td>
              {TIME_SLOTS.map((slot) => {
                const cell = byKey.get(`${interval}:${slot}`);
                const rate = cell?.response_rate ?? 0;
                return (
                  <td key={slot} className="p-1">
                    <div
                      className="rounded py-3 text-sm font-semibold"
                      style={{ backgroundColor: cellColor(rate, maxRate) }}
                      title={`n=${cell?.sample_count ?? 0}`}
                    >
                      {(rate * 100).toFixed(1)}%
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
