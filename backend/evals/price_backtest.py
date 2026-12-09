"""Mandi price back-test: is the trend we show farmers better than "price stays the same"?

The Prices screen shows 7-day and 30-day change. A farmer reads a rising 7-day change as
"it will keep rising". This checks that reading against the naive baseline (next week's
price = today's price) on real Agmarknet/data.gov.in history in Supabase.

For every (market, commodity) series and every day t with a price 7 days later:
  naive:     forecast(t+7) = p(t)
  momentum:  forecast(t+7) = p(t) * (1 + change over the last 7 days)
  mean30:    forecast(t+7) = mean of the last 30 days
Reported: MAPE for each, and how often momentum gets the direction right.

Run:  cd backend && python -m evals.price_backtest [--days 365] [--out report.md]
"""
from __future__ import annotations

import argparse
import bisect
import statistics
from collections import defaultdict
from datetime import date, timedelta

HORIZON = 7


def _price_on_or_before(dates: list[date], prices: list[float], d: date, slack: int = 3) -> float | None:
    """Price on day d, or the last report up to `slack` days before (mandis skip days)."""
    i = bisect.bisect_right(dates, d) - 1
    if i >= 0 and (d - dates[i]).days <= slack:
        return prices[i]
    return None


def backtest_series(points: list[tuple[date, float]], horizon: int = HORIZON) -> list[dict]:
    """One row per forecast origin: actual and each method's forecast."""
    points = sorted(points)
    dates = [d for d, _ in points]
    prices = [p for _, p in points]
    rows = []
    for d, p in points:
        actual = _price_on_or_before(dates, prices, d + timedelta(days=horizon))
        before = _price_on_or_before(dates, prices, d - timedelta(days=horizon))
        if actual is None or before is None or before <= 0 or p <= 0:
            continue
        # the actual must come from after d, not be d's own report
        if dates[bisect.bisect_right(dates, d + timedelta(days=horizon)) - 1] <= d:
            continue
        window = [q for dd, q in points if d - timedelta(days=30) < dd <= d]
        rows.append({
            "actual": actual,
            "naive": p,
            "momentum": p * (p / before),
            "mean30": statistics.fmean(window),
            "up_signal": p > before,
            "went_up": actual > p,
            "flat": actual == p,
        })
    return rows


def mape(rows: list[dict], key: str) -> float:
    return 100 * statistics.fmean(abs(r[key] - r["actual"]) / r["actual"] for r in rows)


def summarize(rows: list[dict]) -> dict:
    moving = [r for r in rows if not r["flat"]]
    return {
        "n": len(rows),
        "mape_naive": mape(rows, "naive"),
        "mape_momentum": mape(rows, "momentum"),
        "mape_mean30": mape(rows, "mean30"),
        "direction_hit": 100 * statistics.fmean(r["up_signal"] == r["went_up"] for r in moving) if moving else None,
    }


def report(by_series: dict[tuple[str, str], list[tuple[date, float]]], min_rows: int = 20) -> str:
    all_rows: list[dict] = []
    per_crop: dict[str, list[dict]] = defaultdict(list)
    used = 0
    for (market, crop), pts in by_series.items():
        rows = backtest_series(pts)
        if len(rows) < min_rows:
            continue
        used += 1
        all_rows += rows
        per_crop[crop] += rows
    if not all_rows:
        return "# Price back-test\n\nNot enough history yet (need series with 20+ forecast days).\n"
    s = summarize(all_rows)
    out = [
        "# Mandi price back-test (7-day horizon)",
        "",
        f"{used} market-crop series, {s['n']} forecast days.",
        "",
        "| Method | MAPE (lower is better) |",
        "|---|---|",
        f"| Naive: next week = today | {s['mape_naive']:.2f}% |",
        f"| Momentum: last week's change continues | {s['mape_momentum']:.2f}% |",
        f"| 30-day average | {s['mape_mean30']:.2f}% |",
        "",
        f"Momentum direction right (price moved): {s['direction_hit']:.1f}% (a coin flip is 50%).",
        "",
        "| Crop | Days | Naive | Momentum | 30-day avg | Direction hit |",
        "|---|---|---|---|---|---|",
    ]
    for crop, rows in sorted(per_crop.items(), key=lambda kv: -len(kv[1])):
        c = summarize(rows)
        hit = f"{c['direction_hit']:.0f}%" if c["direction_hit"] is not None else "-"
        out.append(f"| {crop} | {c['n']} | {c['mape_naive']:.1f}% | {c['mape_momentum']:.1f}% | {c['mape_mean30']:.1f}% | {hit} |")
    best = min(("naive", "momentum", "mean30"), key=lambda k: s[f"mape_{k}"])
    out += ["", f"**Best overall: {best}.**",
            "If naive wins, the app is right not to forecast: show the trend as history, not as a prediction."]
    return "\n".join(out) + "\n"


def load_from_supabase(days: int) -> dict[tuple[str, str], list[tuple[date, float]]]:
    from app.data.mandi.repository import get_supabase_client

    client = get_supabase_client()
    since = (date.today() - timedelta(days=days)).isoformat()
    best: dict[tuple[str, str, str], tuple[int, float]] = {}
    page, size = 0, 1000
    while True:
        res = (client.table("mandi_prices")
               .select("market,commodity,arrival_date,modal_price,source_priority")
               .gte("arrival_date", since).not_.is_("modal_price", "null")
               .order("id").range(page * size, page * size + size - 1).execute())
        for r in res.data or []:
            k = (r["market"], r["commodity"], r["arrival_date"])
            pr = int(r.get("source_priority") or 0)
            if k not in best or pr > best[k][0]:
                best[k] = (pr, float(r["modal_price"]))
        if len(res.data or []) < size:
            break
        page += 1
    series: dict[tuple[str, str], list[tuple[date, float]]] = defaultdict(list)
    for (m, c, d), (_, p) in best.items():
        series[(m, c)].append((date.fromisoformat(d), p))
    return series


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--days", type=int, default=365)
    ap.add_argument("--out", default="")
    a = ap.parse_args()
    text = report(load_from_supabase(a.days))
    print(text)
    if a.out:
        with open(a.out, "w") as f:
            f.write(text)


if __name__ == "__main__":
    main()
