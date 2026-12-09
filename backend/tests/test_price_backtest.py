from datetime import date, timedelta

from evals.price_backtest import backtest_series, report, summarize


def _series(prices):
    start = date(2026, 1, 1)
    return [(start + timedelta(days=i), p) for i, p in enumerate(prices)]


def test_flat_prices_naive_is_perfect():
    rows = backtest_series(_series([1000.0] * 40))
    assert rows and summarize(rows)["mape_naive"] == 0


def test_steady_trend_momentum_beats_naive():
    rows = backtest_series(_series([1000 + 10 * i for i in range(60)]))
    s = summarize(rows)
    assert s["mape_momentum"] < s["mape_naive"]
    assert s["direction_hit"] == 100


def test_report_needs_history():
    assert "Not enough history" in report({("M", "Onion"): _series([1000.0] * 5)})
    assert "Best overall" in report({("M", "Onion"): _series([1000 + (i % 5) for i in range(60)])})


def test_gold_set_loads_and_checks():
    from evals.run_advisory_evals import GOLD, check
    import yaml
    cases = yaml.safe_load(GOLD.read_text())
    assert len(cases) >= 20 and all(c["assert"] for c in cases)
    asserts = [{"type": "icontains-any", "value": ["blast"]}, {"type": "not-icontains", "value": "monocrotophos"}]
    assert check("This is rice BLAST", asserts) == []
    assert len(check("spray monocrotophos", asserts)) == 2
