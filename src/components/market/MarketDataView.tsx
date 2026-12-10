import { useTranslation } from "react-i18next";
import React, { useEffect, useState } from "react";
import { PriceContextHeader } from "./PriceContextHeader";
import { PriceTrendChart } from "./PriceTrendChart";
import { MarketContextCard } from "./MarketContextCard";
import { MarketCalculators } from "./MarketCalculators";
import { MarketInsightCard } from "./MarketInsightCard";
import { MandiRecentReportsTable } from "./MandiRecentReportsTable";
import { MandiAutocomplete } from "./MandiAutocomplete";
import { DataFooter } from "./DataFooter";
import { ErrorBoundary } from "../common/ErrorBoundary";
import { MandiCompareView, CompareSlot } from "./MandiCompareView";
import { fetchLatestPrices, fetchMarketTrend, MarketTrendResponse } from "../../services/marketApi";
import { Download } from "lucide-react";

export interface MarketSelection {
  commodity: string;
  state: string;
  market: string;
  /** bump to re-apply the same selection */
  nonce: number;
}

interface MarketDataViewProps {
  initialCommodity?: string;
  initialState?: string;
  initialMarket?: string;
  /** set by the Mandi Explorer: clicking a card loads it here (Revisions §2.7, one selection model) */
  selection?: MarketSelection | null;
  /** saved farm size, used to prefill the margin calculator */
  farmFieldSizeAcres?: number | null;
  /** slots pushed from MandiExplore Compare buttons (lifted from App.tsx) */
  externalCompareSlots?: { state: string; market: string }[];
  /** the farm's district: with no mandi chosen yet, open on the latest report from a mandi here */
  preferDistrict?: string | null;
}

type MoreTab = "calc" | "reports" | "compare";

export const MarketDataView: React.FC<MarketDataViewProps> = ({
  initialCommodity = "",
  initialState = "",
  initialMarket = "",
  selection,
  farmFieldSizeAcres,
  externalCompareSlots = [],
  preferDistrict,
}) => {
  const { t } = useTranslation();
  // Read initial query params from URL if present
  const getInitialParam = (key: string, fallback: string) => {
    if (typeof window === "undefined") return fallback;
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(key) || fallback;
  };

  const getInitialDays = (): 7 | 30 | 90 | 180 => {
    if (typeof window === "undefined") return 30;
    const urlParams = new URLSearchParams(window.location.search);
    const d = Number(urlParams.get("days"));
    if ([7, 30, 90, 180].includes(d)) return d as 7 | 30 | 90 | 180;
    return 30;
  };

  const [commodity, setCommodity] = useState(() => getInitialParam("commodity", initialCommodity));
  const [state, setState] = useState(() => getInitialParam("state", initialState));
  const [market, setMarket] = useState(() => getInitialParam("market", initialMarket));
  const [rangeDays, setRangeDays] = useState<7 | 30 | 90 | 180>(getInitialDays);
  const [trendData, setTrendData] = useState<MarketTrendResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [more, setMore] = useState<MoreTab>("calc");
  const [autoPicked, setAutoPicked] = useState(false);
  const pickTried = React.useRef("");
  const trendReq = React.useRef(0);
  // A "Compare" tap in the mandi list below should show the comparison.
  useEffect(() => { if (externalCompareSlots.length) setMore("compare"); }, [externalCompareSlots.length]);

  // Open on a real mandi instead of an empty "choose a mandi": the latest report for this crop
  // from the farm's district, or else from the state.
  useEffect(() => {
    const key = `${commodity}|${state}`;
    if (pickTried.current === key || market || !commodity || !state) return;
    pickTried.current = key;
    fetchLatestPrices(commodity, state, undefined, undefined, 50).then((r) => {
      const recs = r.records.filter((x) => x.modal_price != null && x.market);
      const pick = recs.find((x) => preferDistrict && x.district === preferDistrict) || recs[0];
      if (pick) setMarket((m) => m || pick.market);
    }, () => { /* the hint below still lets them choose */ }).finally(() => setAutoPicked(true));
  }, [commodity, state, market]);

  // When state changes, reset the market so users don't get a stale/mismatched market
  const prevState = React.useRef(state);
  useEffect(() => {
    if (prevState.current !== state) {
      setMarket("");
      setTrendData(null);
      trendReq.current += 1; // drop any answer still on its way for the old state
      prevState.current = state;
    }
  }, [state]);

  useEffect(() => {
    if (!selection) return;
    setCommodity(selection.commodity);
    setState(selection.state);
    setMarket(selection.market);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }, [selection?.nonce]);

  // Sync URL query params on selection changes without reloading
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    params.set("commodity", commodity);
    params.set("state", state);
    params.set("market", market);
    params.set("days", rangeDays.toString());
    const newUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState({}, "", newUrl);
  }, [commodity, state, market, rangeDays]);

  const loadTrend = async () => {
    const req = ++trendReq.current;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchMarketTrend(commodity, market, state, rangeDays);
      if (req === trendReq.current) setTrendData(data);
    } catch (err: any) {
      if (req === trendReq.current) setError(err.message || "Failed to load market trend");
    } finally {
      if (req === trendReq.current) setLoading(false);
    }
  };

  // Only auto-load when both commodity and market are selected
  useEffect(() => {
    if (commodity && market && state) {
      loadTrend();
    }
  }, [commodity, market, state, rangeDays]);


  // Export current series to CSV
  const downloadCsv = () => {
    if (!trendData || !trendData.points || trendData.points.length === 0) return;
    const headers = [
      "Date",
      "Commodity",
      "Market",
      "State",
      "Modal_Price_Rs_Qtl",
      "Modal_Price_Rs_Kg",
      "Min_Price_Rs_Qtl",
      "Max_Price_Rs_Qtl",
      "Varieties_Reported",
    ];
    const rows = trendData.points.map((p) => [
      p.date,
      commodity,
      market,
      state,
      p.modal !== null ? p.modal : "",
      p.modal !== null ? (p.modal / 100).toFixed(2) : "",
      p.min !== null ? p.min : "",
      p.max !== null ? p.max : "",
      p.n_varieties,
    ]);
    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `mandi_${commodity}_${market}_${trendData.range.from}_to_${trendData.range.to}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Latest price and changes come from the API, which compares against a real report
  // ~7 / ~30 days before the latest one and suppresses them under 3 reports. The old
  // client-side math compared against the 4th-last and the first report, which printed
  // the same "+7%" for both windows from just two reports (cleanup doc P3).
  const availablePoints = (trendData?.points || []).filter((p) => p.modal !== null);
  const latestPrice =
    trendData?.latest_modal ?? (availablePoints.length > 0 ? availablePoints[availablePoints.length - 1].modal : null);
  const change7d: number | null = trendData?.thin_data ? null : trendData?.change_7d_pct ?? null;
  const change30d: number | null = trendData?.thin_data ? null : trendData?.change_30d_pct ?? null;

  return (
    <div className="space-y-6">
      {/* Arva Controls Bar */}
      <div className="bg-surface rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label className="block text-sm font-medium text-ink-soft mb-1.5">
              {t("mk.crop")}
            </label>
            <select
              value={commodity}
              onChange={(e) => setCommodity(e.target.value)}
              className="h-11 bg-ground border border-line rounded-xl px-3 text-base text-ink focus:outline-none focus:ring-2 focus:ring-brand"
            >
              <option value="">{t("mk.selectCrop")}</option>
              <option value="Arecanut">Arecanut</option>
              <option value="Bajra">Bajra (Pearl Millet)</option>
              <option value="Banana">Banana</option>
              <option value="Brinjal">Brinjal</option>
              <option value="Chilli">Chilli / Green Chilli</option>
              <option value="Coconut">Coconut</option>
              <option value="Cotton">Cotton</option>
              <option value="Groundnut">Groundnut</option>
              <option value="Jowar">Jowar (Sorghum)</option>
              <option value="Maize">Maize</option>
              <option value="Onion">Onion</option>
              <option value="Potato">Potato</option>
              <option value="Ragi">Ragi (Finger Millet)</option>
              <option value="Rice">Rice / Paddy</option>
              <option value="Soyabean">Soyabean</option>
              <option value="Sugarcane">Sugarcane</option>
              <option value="Tomato">Tomato</option>
              <option value="Turmeric">Turmeric</option>
              <option value="Wheat">Wheat</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-ink-soft mb-1.5">
              {t("mk.state")}
            </label>
            <select
              value={state}
              onChange={(e) => {
                setState(e.target.value);
                setMarket("");
              }}
              className="h-11 bg-ground border border-line rounded-xl px-3 text-base text-ink focus:outline-none focus:ring-2 focus:ring-brand"
            >
              <option value="">{t("mk.selectState")}</option>
              <option value="Andhra Pradesh">Andhra Pradesh</option>
              <option value="Assam">Assam</option>
              <option value="Bihar">Bihar</option>
              <option value="Chhattisgarh">Chhattisgarh</option>
              <option value="Gujarat">Gujarat</option>
              <option value="Haryana">Haryana</option>
              <option value="Karnataka">Karnataka</option>
              <option value="Keralam">Kerala (Keralam)</option>
              <option value="Madhya Pradesh">Madhya Pradesh</option>
              <option value="Maharashtra">Maharashtra</option>
              <option value="Odisha">Odisha</option>
              <option value="Punjab">Punjab</option>
              <option value="Rajasthan">Rajasthan</option>
              <option value="Tamil Nadu">Tamil Nadu</option>
              <option value="Telangana">Telangana</option>
              <option value="Tripura">Tripura</option>
              <option value="Uttar Pradesh">Uttar Pradesh</option>
              <option value="Uttarakhand">Uttarakhand</option>
              <option value="West Bengal">West Bengal</option>
            </select>
          </div>

          <MandiAutocomplete
            state={state}
            commodity={commodity}
            value={market}
            onChange={setMarket}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {trendData && trendData.points.length > 0 && (
            <button
              onClick={downloadCsv}
              title={t("mk.exportCsv")}
              className="flex items-center gap-1.5 h-11 px-4 bg-ground hover:bg-tint text-ink border border-line rounded-full text-sm transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-brand" />
              <span>{t("mk.exportCsv")}</span>
            </button>
          )}

        </div>
      </div>

      {error && (
        <div className="p-4 bg-bad-bg rounded-2xl text-bad">
          {error}
          {error.toLowerCase().includes('0 report') || error.toLowerCase().includes('no data') || error.toLowerCase().includes('not found') ? (
            <p className="mt-1 text-sm">{t("mk.tryOther")}</p>
          ) : null}
        </div>
      )}

      {!trendData && loading && (
        <div className="bg-surface rounded-2xl p-6 space-y-4" role="status" aria-label={t("mk.loading")}>
          <div className="skeleton h-8 w-1/3" /><div className="skeleton h-56 w-full" />
        </div>
      )}

      {!trendData && !loading && !error && (
        <p className="bg-surface rounded-2xl px-5 py-6 text-ink-soft">
          {!commodity ? t("mk.chooseCrop") : !state ? t("mk.chooseState") : autoPicked ? t("mk.noRecent") : t("mk.chooseMandi")}
        </p>
      )}

      {trendData && (
        <>
          <PriceContextHeader
            commodity={trendData.commodity}
            market={trendData.market}
            state={trendData.state}
            unit={trendData.unit}
            latestPrice={latestPrice}
            change7dPct={change7d}
            change30dPct={change30d}
            coverage={trendData.coverage}
            firstReportedDate={trendData.first_reported_date}
            maxGapDays={trendData.max_gap_days}
            varietiesIncluded={trendData.varieties_included}
            latestDate={trendData.latest_date}
            reportsInWindow={trendData.reports_in_window}
            mergedNames={trendData.market_names_merged}
          />

          <PriceTrendChart
            points={trendData.points}
            unit={trendData.unit}
            rangeDays={rangeDays}
            onRangeChange={setRangeDays}
            isLoading={loading}
          />

          <ErrorBoundary fallbackTitle="Unable to load grounded market insight">
            <MarketInsightCard
              commodity={commodity}
              market={market}
              state={state}
              days={rangeDays}
            />
          </ErrorBoundary>

          <ErrorBoundary fallbackTitle="Unable to load market-weather context">
            <MarketContextCard
              commodity={commodity}
              market={market}
              state={state}
              days={rangeDays}
            />
          </ErrorBoundary>

          <DataFooter
            asOf={trendData.as_of}
            stale={trendData.stale}
            sources={trendData.sources}
            latestReportDate={trendData.latest_date}
            marketName={trendData.market}
          />
        </>
      )}

      {commodity && (
        <section className="space-y-4">
          <div role="tablist" aria-label={t("mk.moreTools")} className="inline-flex flex-wrap rounded-full bg-ash p-1">
            {([
              ["calc", t("mk.tabSell")],
              ["reports", t("mk.tabReports")],
              ["compare", t("mk.tabCompare")],
            ] as [MoreTab, string][]).filter(([k]) => k === "compare" || trendData).map(([k, label]) => (
              <button key={k} role="tab" aria-selected={more === k} onClick={() => setMore(k)}
                className={`h-10 px-4 rounded-full text-sm font-semibold transition-colors ${more === k ? "bg-surface text-ink" : "text-ink-soft hover:text-ink"}`}>
                {label}
              </button>
            ))}
          </div>

          {trendData && more === "calc" && (
            <ErrorBoundary fallbackTitle="Unable to load decision calculators">
              <MarketCalculators
                commodity={commodity}
                market={market}
                state={state}
                currentPrice={latestPrice}
                defaultFieldSizeAcres={farmFieldSizeAcres}
              />
            </ErrorBoundary>
          )}

          {trendData && more === "reports" && (
            <ErrorBoundary fallbackTitle="Unable to load raw arrival reports">
              <MandiRecentReportsTable
                commodity={commodity}
                market={market}
                state={state}
              />
            </ErrorBoundary>
          )}

          {(more === "compare" || !trendData) && (
            <ErrorBoundary fallbackTitle="Unable to load comparison view">
              <MandiCompareView
                commodity={commodity}
                rangeDays={rangeDays}
                externalSlots={externalCompareSlots}
              />
            </ErrorBoundary>
          )}
        </section>
      )}
    </div>
  );
};
