import React from "react";
import { useTranslation } from "react-i18next";
import { AlertTriangle, Clock, Database } from "lucide-react";

interface DataFooterProps {
  asOf: string;
  stale: boolean;
  sources: Record<string, number>;
  sourceAttribution?: string;
  /** date of the newest report for this market (YYYY-MM-DD) */
  latestReportDate?: string | null;
  marketName?: string;
}

const daysAgo = (iso: string): number => {
  const then = new Date(iso.slice(0, 10) + "T00:00:00").getTime();
  return Math.max(0, Math.floor((Date.now() - then) / 86_400_000));
};

export const DataFooter: React.FC<DataFooterProps> = ({
  asOf,
  stale,
  sources,
  sourceAttribution,
  latestReportDate,
  marketName,
}) => {
  const { t } = useTranslation();
  const formattedAsOf = new Date(asOf).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  });

  const sourceLabels: Record<string, string> = {
    datagov_live: "data.gov.in (Daily Live)",
    agmarknet_pkg: "Agmarknet (Direct)",
    ceda: "CEDA Ashoka (Mirror)",
    kaggle_seed: "Kaggle (Historical Seed)",
  };

  return (
    <div className="mt-8 pt-5 border-t border-line text-sm text-ink-soft space-y-4">
      {stale && (
        <div className="flex items-center gap-2.5 p-3.5 bg-warn-bg border border-warn-bg rounded-2xl text-warn">
          <AlertTriangle className="w-4 h-4 shrink-0 text-warn" />
          <span>
            {latestReportDate ? (
              <>
                {t("priceFooter.latestFrom", { market: marketName || t("priceFooter.thisMarket") })}{" "}
                <strong className="font-bold text-[#6d370e]">
                  {new Date(latestReportDate.slice(0, 10) + "T00:00:00").toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                  })}
                </strong>{" "}
                {t("priceFooter.daysAgo", { days: daysAgo(latestReportDate) })}
              </>
            ) : (
              <>{t("priceFooter.noRecent", { market: marketName || t("priceFooter.thisMarket") })}</>
            )}
          </span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-ink-soft">
          <Clock className="w-3.5 h-3.5 text-brand" />
          <span>{t("priceFooter.lastFetched", { time: formattedAsOf })}</span>
        </div>

        {sources && Object.keys(sources).length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-1.5 text-ink-soft">
              <Database className="w-3.5 h-3.5 text-brand" /> {t("priceFooter.sources")}
            </span>
            {Object.entries(sources).map(([src, count]) => (
              <span
                key={src}
                className="px-2.5 py-0.5 bg-ground border border-line text-ink rounded-full text-sm"
              >
                {sourceLabels[src] || src}: {count}
              </span>
            ))}
          </div>
        )}
      </div>

      <p className="text-sm leading-relaxed text-ink-soft">
        {sourceAttribution ||
          t("priceFooter.attribution")}
      </p>
    </div>
  );
};
