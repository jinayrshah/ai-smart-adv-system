import React, { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { stateLabel } from "../../i18n/labels";
import { Search, MapPin, ChevronDown, Loader2 } from "lucide-react";
import { fetchMarketList, MarketListItem } from "../../services/marketApi";

interface MandiAutocompleteProps {
  state: string;
  commodity: string;
  value: string;
  onChange: (market: string) => void;
}

export const MandiAutocomplete: React.FC<MandiAutocompleteProps> = ({
  state,
  commodity,
  value,
  onChange,
}) => {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState(value);
  const [allMarkets, setAllMarkets] = useState<MarketListItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Sync internal search term when external value changes
  useEffect(() => {
    setSearchTerm(value);
  }, [value]);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Whenever state or commodity changes, load the full list of markets from backend
  useEffect(() => {
    if (!state) {
      setAllMarkets([]);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setLoadError(null);
    setAllMarkets([]);

    fetchMarketList(state, commodity || undefined)
      .then((res) => {
        if (!cancelled) {
          setAllMarkets(res.markets || []);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setLoadError(err.message || t("mkMandi.loadFailed"));
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [state, commodity]);

  // Filter by search term (client-side, instant)
  const filtered = searchTerm.trim()
    ? allMarkets.filter((m) =>
        m.market.toLowerCase().includes(searchTerm.toLowerCase().trim())
      )
    : allMarkets;

  const handleSelect = (marketName: string) => {
    setSearchTerm(marketName);
    onChange(marketName);
    setIsOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (searchTerm.trim()) {
        const exactMatch = allMarkets.find(
          (m) => m.market.toLowerCase() === searchTerm.trim().toLowerCase()
        );
        const committed = exactMatch ? exactMatch.market : searchTerm.trim();
        setSearchTerm(committed);
        onChange(committed);
        setIsOpen(false);
      }
    } else if (e.key === "Escape") {
      setIsOpen(false);
    }
  };

  const handleBlur = () => {
    if (searchTerm.trim() && searchTerm.trim() !== value) {
      const exactMatch = allMarkets.find(
        (m) => m.market.toLowerCase() === searchTerm.trim().toLowerCase()
      );
      const committed = exactMatch ? exactMatch.market : searchTerm.trim();
      setSearchTerm(committed);
      onChange(committed);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <label className="block text-sm font-bold text-ink-soft mb-1.5">
        {t("mkMandi.label")}
      </label>
      <div className="relative">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
          placeholder={state ? t("mkMandi.search") : t("mkMandi.stateFirst")}
          disabled={!state}
          className="bg-ground border border-line rounded-full pl-8 pr-7 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-brand w-52 disabled:opacity-40 disabled:cursor-not-allowed"
        />
        {loading ? (
          <Loader2 className="w-3.5 h-3.5 text-brand absolute left-3 top-1/2 -translate-y-1/2 animate-spin" />
        ) : (
          <Search className="w-3.5 h-3.5 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
        )}
        <button
          type="button"
          onClick={() => state && setIsOpen(!isOpen)}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-brand cursor-pointer"
        >
          <ChevronDown className="w-3.5 h-3.5" />
        </button>
      </div>

      {isOpen && state && (
        <div className="absolute left-0 top-full mt-2 w-72 bg-surface rounded-2xl shadow-xl z-50 max-h-72 overflow-y-auto py-1">
          <div className="px-3.5 py-1.5 text-sm font-bold text-ink-soft border-b border-line flex items-center justify-between sticky top-0 bg-white">
            <span>
              {t("mkMandi.stateMandis", { state: stateLabel(t, state) })}
              {!loading && allMarkets.length > 0 && (
                <span className="ml-1.5 text-ink-muted normal-case">
                  ({t("mkMandi.nOfM", { n: filtered.length, m: allMarkets.length })})
                </span>
              )}
            </span>
            {loading && (
              <span className="text-brand text-sm font-bold flex items-center gap-1">
                <Loader2 className="w-3 h-3 animate-spin" />
                {t("common.loading")}
              </span>
            )}
          </div>

          {loadError ? (
            <div className="px-3.5 py-3 text-sm text-rose-600">
              {loadError}. {t("mkMandi.typeCustom")}
            </div>
          ) : loading ? (
            <div className="px-3.5 py-4 text-sm text-ink-soft text-center">
              {t("mkMandi.fetching")}
            </div>
          ) : filtered.length === 0 ? (
            <div className="px-3.5 py-3 text-sm text-ink-soft">
              {allMarkets.length === 0
                ? t("mkMandi.noneFound", { what: `${stateLabel(t, state)}${commodity ? ` / ${commodity}` : ""}` })
                : t("mkMandi.noMatch", { term: searchTerm })}
            </div>
          ) : (
            filtered.map((m) => (
              <button
                key={`${m.market}-${m.district}`}
                type="button"
                onClick={() => handleSelect(m.market)}
                className={`w-full text-left px-3.5 py-2 text-sm flex items-center justify-between hover:bg-ground transition-colors cursor-pointer ${
                  m.market.toLowerCase() === value.toLowerCase()
                    ? "bg-tint text-brand font-bold border-l-2 border-brand"
                    : "text-ink"
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <MapPin className="w-3.5 h-3.5 text-ink-muted shrink-0" />
                  <div className="min-w-0">
                    <span className="block truncate">{m.market}</span>
                    {m.district && (
                      <span className="text-sm text-ink-muted block truncate">
                        {m.district}
                      </span>
                    )}
                  </div>
                </div>
                <span className="text-sm px-2 py-0.5 rounded-full bg-ground text-ink-soft border border-line shrink-0 ml-2">
                  {m.records}d
                </span>
              </button>
            ))
          )}

          {/* Free-type hint */}
          {searchTerm.trim() && !filtered.some(
            (m) => m.market.toLowerCase() === searchTerm.toLowerCase().trim()
          ) && !loading && (
            <div className="px-3.5 py-2 border-t border-line mt-1 bg-ground/50">
              <button
                type="button"
                onClick={() => handleSelect(searchTerm.trim())}
                className="w-full text-left text-sm text-brand hover:underline transition-colors flex items-center gap-1.5 font-bold cursor-pointer"
              >
                <span>↵</span>
                {t("mkMandi.useName", { name: searchTerm.trim() })}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
