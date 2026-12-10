import React, { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  CartesianGrid, ComposedChart, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import type { TrendPoint } from "../../services/marketApi";

interface PriceTrendChartProps {
  points: TrendPoint[];
  unit: string;
  rangeDays: 7 | 30 | 90 | 180;
  onRangeChange: (days: 7 | 30 | 90 | 180) => void;
  isLoading?: boolean;
}

/** Revisions §2.7: below this many reports a line chart of isolated dots looks broken. */
export const THIN_DATA_MIN_REPORTS = 3;

const BRAND = "var(--color-brand)";
const RANGES: { d: 7 | 30 | 90 | 180; l: string }[] = [
  { d: 7, l: "mk.r7" }, { d: 30, l: "mk.r30" }, { d: 90, l: "mk.r90" }, { d: 180, l: "mk.r180" },
];
const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
const day = (iso: string, year = false) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", ...(year ? { year: "numeric" } : {}) });

function Tip({ active, payload }: any) {
  const { t } = useTranslation();
  if (!active || !payload?.length) return null;
  const p: TrendPoint = payload[0].payload;
  return (
    <div className="bg-surface border border-line rounded-xl px-3 py-2 shadow-lg text-sm num">
      <p className="text-ink-soft">{day(p.date, true)}</p>
      {p.modal == null ? (
        <p className="text-ink">{t("mk.noReportDay")}</p>
      ) : (
        <>
          <p className="text-ink font-semibold">{t("mk.perQtl", { p: inr(p.modal) })} <span className="font-normal text-ink-soft">({inr(p.modal / 100)}{t("mkHeader.perKg")})</span></p>
          {p.min != null && p.max != null && <p className="text-ink-soft">{t("mk.lowHigh", { lo: inr(p.min), hi: inr(p.max) })}</p>}
        </>
      )}
    </div>
  );
}

export const PriceTrendChart: React.FC<PriceTrendChartProps> = ({ points, rangeDays, onRangeChange, isLoading }) => {
  const { t } = useTranslation();
  const [asTable, setAsTable] = useState(false);
  const reports = points.filter((p) => p.modal != null);
  const hasData = reports.length > 0;
  const isThin = hasData && reports.length < THIN_DATA_MIN_REPORTS;

  // Daily mandi reports are noisy and patchy: plot each report as a dot and draw the trend as a
  // rolling average of the last few reports, only over the dates that actually have reports.
  const WINDOW = Math.min(7, Math.max(3, Math.round(reports.length / 6)));
  const data = useMemo(() => {
    if (!reports.length) return [];
    const firstD = reports[0].date, lastD = reports[reports.length - 1].date;
    const out: any[] = [];
    const recent: number[] = [];
    for (const p of points) {
      if (p.date < firstD || p.date > lastD) continue;
      if (p.modal != null) { recent.push(p.modal); if (recent.length > WINDOW) recent.shift(); }
      out.push({ ...p, trend: p.modal != null ? recent.reduce((a, b) => a + b, 0) / recent.length : null });
    }
    return out;
  }, [points, reports.length, WINDOW]);
  const last = reports[reports.length - 1];
  const avg = hasData ? reports.reduce((s, p) => s + (p.modal as number), 0) / reports.length : 0;
  const trendPts = data.filter((d) => d.trend != null);
  const startT = trendPts[Math.min(WINDOW - 1, trendPts.length - 1)];
  const endT = trendPts[trendPts.length - 1];
  const change = startT && endT && startT !== endT ? endT.trend - startT.trend : null;
  const changePct = change != null ? (change / startT.trend) * 100 : null;
  const daysSinceLast = last ? Math.round((Date.now() - new Date(`${last.date}T00:00:00`).getTime()) / 86400000) : 0;

  return (
    <section className="bg-surface rounded-2xl p-5 sm:p-6 text-ink">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold">{t("mk.trendTitle")}</h2>
          {change != null && !isThin && (
            <p className={`mt-1 num ${Math.abs(changePct!) < 1 ? "text-ink-soft" : change > 0 ? "text-good" : "text-bad"}`}>
              {Math.abs(changePct!) < 1 ? t("mk.flat") : t(change > 0 ? "mk.up" : "mk.down", { amt: inr(Math.abs(change)), pct: Math.abs(changePct!).toFixed(1) })}
              <span className="text-ink-soft">{t("mk.fromTo", { a: day(startT.date), b: day(endT.date) })}</span>
            </p>
          )}
          {hasData && daysSinceLast > 7 && (
            <p className="mt-1 text-sm text-warn">{t("mk.staleSince", { d: day(last.date) })}</p>
          )}
        </div>
        <div role="tablist" aria-label={t("mk.timeRange")} className="inline-flex self-start rounded-full bg-ash p-1">
          {RANGES.map((r) => (
            <button key={r.d} role="tab" aria-selected={rangeDays === r.d} onClick={() => onRangeChange(r.d)}
              className={`h-9 px-3 rounded-full text-sm ${rangeDays === r.d ? "bg-surface text-ink font-semibold" : "text-ink-soft hover:text-ink"}`}>
              {t(r.l)}
            </button>
          ))}
        </div>
      </div>

      {!hasData && !isLoading ? (
        <p className="mt-6 rounded-xl bg-ground px-4 py-6 text-ink-soft">
          {t("mk.noReports", { n: rangeDays })}
        </p>
      ) : isThin || asTable ? (
        <div className="mt-6 overflow-x-auto">
          {isThin && <p className="mb-3 text-ink-soft">{t("mk.thin", { n: reports.length })}</p>}
          <table className="w-full text-left num">
            <thead className="text-sm text-ink-soft">
              <tr><th className="py-2 pr-4 font-medium">{t("mk.date")}</th><th className="py-2 pr-4 font-medium text-right">{t("mk.modalQtl")}</th><th className="py-2 pr-4 font-medium text-right">{t("mkInsight.rsKg")}</th><th className="py-2 font-medium text-right">{t("mk.range")} {t("mkInsight.rsQtl")}</th></tr>
            </thead>
            <tbody>
              {reports.slice().reverse().map((p) => (
                <tr key={p.date} className="border-t border-line">
                  <td className="py-2 pr-4">{day(p.date, true)}</td>
                  <td className="py-2 pr-4 text-right font-semibold">{(p.modal as number).toLocaleString("en-IN")}</td>
                  <td className="py-2 pr-4 text-right">{((p.modal as number) / 100).toFixed(2)}</td>
                  <td className="py-2 text-right">{p.min != null && p.max != null ? `${p.min.toLocaleString("en-IN")} – ${p.max.toLocaleString("en-IN")}` : "–"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-6 h-72" role="img" aria-label={t("mk.chartLabel", { n: rangeDays })}>
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="var(--color-line)" strokeOpacity={0.6} />
              <XAxis dataKey="date" tickFormatter={(d) => day(d)} minTickGap={40} tickLine={false} axisLine={false}
                tick={{ fontSize: 13, fill: "var(--color-ink-soft)" }} />
              <YAxis width={64} tickCount={4} domain={["auto", "auto"]} tickFormatter={inr} tickLine={false} axisLine={false}
                tick={{ fontSize: 13, fill: "var(--color-ink-soft)" }} />
              <Tooltip content={<Tip />} cursor={{ stroke: "var(--color-ink-muted)", strokeWidth: 1 }} />
              <ReferenceLine y={avg} stroke="var(--color-ink-muted)" strokeDasharray="4 4" />
              <Line dataKey="modal" stroke="none" isAnimationActive={false} legendType="none"
                dot={{ r: 2.5, fill: "var(--color-ink-muted)", fillOpacity: 0.55, stroke: "none" }}
                activeDot={{ r: 5, fill: BRAND, stroke: "var(--color-surface)", strokeWidth: 2 }} />
              <Line dataKey="trend" stroke={BRAND} strokeWidth={2.5} type="monotone" connectNulls isAnimationActive={false}
                dot={false} activeDot={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}

      {hasData && !isThin && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-ink-soft">
          <p>
            {t("mk.legend", { w: WINDOW, avg: inr(avg) })}
          </p>
          <button onClick={() => setAsTable(!asTable)} className="text-brand font-medium underline underline-offset-4">
            {asTable ? t("mk.showChart") : t("mk.showTable")}
          </button>
        </div>
      )}
    </section>
  );
};
