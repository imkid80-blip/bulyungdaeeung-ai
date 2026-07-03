// Created: 2026-07-02 16:08:38
// Design Ref: docs/02-design/features/bulyungdaeeung.design.md #5.4 S-003 (marginal utility line chart)
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { t } from "../../i18n";
import type { MarginalUtilityPoint } from "../../types";

export default function MarginalUtilityChart({ data }: { data: MarginalUtilityPoint[] }) {
  const chartData = data.map((d) => ({
    ...d,
    cumulative_pct: +(d.cumulative_response_rate * 100).toFixed(1),
    marginal_pct: +(d.marginal_response_rate * 100).toFixed(1),
  }));

  return (
    <div className="rounded border border-slate-200 bg-white p-4">
      <h3 className="mb-3 text-sm font-bold text-slate-700">{t("optimization.curveTitle")}</h3>
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={chartData} margin={{ top: 8, right: 24, bottom: 8, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis
            dataKey="visit_sequence"
            tick={{ fontSize: 12 }}
            label={{ value: t("optimization.visitSeq"), position: "insideBottom", offset: -4, fontSize: 12 }}
          />
          <YAxis unit="%" tick={{ fontSize: 12 }} />
          <Tooltip formatter={(value: number | string) => `${value}%`} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Line
            type="monotone"
            dataKey="cumulative_pct"
            name={t("optimization.cumulative")}
            stroke="#2563eb"
            strokeWidth={2}
          />
          <Line
            type="monotone"
            dataKey="marginal_pct"
            name={t("optimization.marginal")}
            stroke="#f59e0b"
            strokeWidth={2}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
