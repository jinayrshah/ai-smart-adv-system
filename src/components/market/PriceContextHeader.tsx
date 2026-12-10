import React from "react";
import { useTranslation } from "react-i18next";
import { cropLabel, stateLabel } from "../../i18n/labels";
import { TrendingUp, TrendingDown, Calendar, CheckCircle2, AlertCircle } from "lucide-react";

interface PriceContextHeaderProps {
  commodity: string;
  market: string;
  state: string;
  unit: string;
  latestPrice: number | null;
  change7dPct?: number | null;
  change30dPct?: number | null;
  coverage: {
    expected_days: number;
    days_with_data: number;
  };
  firstReportedDate?: string | null;
  maxGapDays?: number;
  varietiesIncluded?: string[];
  latestDate?: string | null;
  reportsInWindow?: number;
  mergedNames?: string[];
}

const fmtDate = (iso?: string | null) =>
  iso
    ? new Date(iso.slice(0, 10) + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
    : "";

export const PriceContextHeader: React.FC<PriceContextHeaderProps> = ({
  commodity,
  market,
  state,
  unit,
  latestPrice,
  change7dPct,
  change30dPct,
  coverage,
  firstReportedDate,
  maxGapDays,
  varietiesIncluded,
  latestDate,
  reportsInWindow,
  mergedNames,
}) => {
  const { t } = useTranslation();
  const unitLabel = unit === "Rs/Quintal" ? t("mkHeader.quintal") : unit;
  const coveragePct = Math.round((coverage.days_with_data / (coverage.expected_days || 1)) * 100);
  const isHealthyCoverage = coveragePct >= 60;
  /** §2.7: suppress % badges when fewer than 3 reports — they're built from the same 2 points */
  const isThinWindow = typeof reportsInWindow === "number" && reportsInWindow < 3;

  return (
    <div className="bg-surface rounded-2xl p-6 sm:p-8 mb-6 text-ink">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div>
          <div className="flex items-center gap-2 text-sm font-bold text-brand mb-1.5">
            <span>{stateLabel(t, state)}</span>
            <span>•</span>
            <span>{t("mkHeader.apmc", { market })}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-brand flex flex-wrap items-center gap-4">
            <span>{cropLabel(t, commodity)}</span>
            {latestPrice !== null && (
              <span className="flex flex-wrap items-baseline gap-2.5">
                <span className="text-3xl sm:text-4xl font-bold text-brand">
                  ₹{latestPrice.toLocaleString("en-IN")}
                  <span className="text-sm font-sans font-normal text-ink-soft ml-1.5">/{unitLabel}</span>
                </span>
                <span className="text-sm font-bold text-accent bg-brand px-3 py-1 rounded-full">
                  ₹{(latestPrice / 100).toFixed(2)} {t("mkHeader.perKg")}
                </span>
              </span>
            )}
          </h2>
          {latestDate && (
            <p className="text-sm text-ink-soft mt-1.5">
              {t("mkHeader.latestArrival", { date: fmtDate(latestDate) })}
              {reportsInWindow !== undefined && ` • ${t("mkHeader.reportsInPeriod", { count: reportsInWindow })}`}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!isThinWindow && change7dPct !== undefined && change7dPct !== null && (
            <div
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-bold ${
                change7dPct >= 0
                  ? "bg-tint text-good border border-line"
                  : "bg-rose-50 text-rose-800 border border-rose-200"
              }`}
            >
              {change7dPct >= 0 ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
              <span>{change7dPct > 0 ? `+${change7dPct}%` : `${change7dPct}%`} {t("mkHeader.vsWeek")}</span>
            </div>
          )}

          {!isThinWindow && change30dPct !== undefined && change30dPct !== null && (
            <div
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-bold ${
                change30dPct >= 0
                  ? "bg-tint text-good border border-line"
                  : "bg-rose-50 text-rose-800 border border-rose-200"
              }`}
            >
              {change30dPct >= 0 ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
              <span>{change30dPct > 0 ? `+${change30dPct}%` : `${change30dPct}%`} {t("mkHeader.vsMonth")}</span>
            </div>
          )}

          {isThinWindow && (reportsInWindow ?? 0) > 0 && (
            <div className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-bold bg-amber-50 border border-amber-200 text-amber-800">
              <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 text-amber-600" />
              <span>
                {t("mkHeader.tooFew", { count: reportsInWindow })}
              </span>
            </div>
          )}

          <div
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-bold border ${
              isHealthyCoverage
                ? "bg-ground border-line text-ink"
                : "bg-amber-50 border-amber-200 text-amber-800"
            }`}
          >
            {isHealthyCoverage ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-brand" />
            ) : (
              <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
            )}
            <span>
              {t("mkHeader.coverage", { have: coverage.days_with_data, total: coverage.expected_days })}
            </span>
          </div>
        </div>
      </div>

      {(firstReportedDate || maxGapDays !== undefined || (varietiesIncluded && varietiesIncluded.length > 0)) && (
        <div className="mt-5 pt-3.5 border-t border-line flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ink-soft">
          {firstReportedDate && (
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-ink">{t("mkHeader.firstRecorded")}</span>
              <span>{fmtDate(firstReportedDate)}</span>
            </div>
          )}
          {maxGapDays !== undefined && (
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-ink">{t("mkHeader.maxGap")}</span>
              <span>{maxGapDays === 0 ? t("mkHeader.none") : t("mkHeader.days", { count: maxGapDays })}</span>
            </div>
          )}
          {mergedNames && mergedNames.length > 1 && (
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-semibold text-ink">{t("mkHeader.aliases")}</span>
              <span>{mergedNames.join(", ")}</span>
            </div>
          )}
          {varietiesIncluded && varietiesIncluded.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-semibold text-ink">{t("mkHeader.varieties")}</span>
              <span className="bg-ground px-2.5 py-0.5 rounded-full text-ink border border-line">
                {varietiesIncluded.join(", ")}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
