"""Today-screen alerts: weather hazards, pest-weather windows and big weekly price moves."""

from datetime import date

from app.domain.advisory.alerts import build_alerts, pest_alerts, price_alert, weather_alerts

TODAY = date(2026, 1, 10)


def day(i, **kw):
    base = {"date": f"2026-01-{10 + i:02d}", "phase": "today" if i == 0 else "future",
            "tmax_c": 28.0, "tmin_c": 15.0, "precip_mm": 0.0, "rh_mean_pct": 60.0}
    return base | kw


def test_calm_weather_gives_no_alerts():
    assert build_alerts([day(i) for i in range(5)], "Wheat", "Tillering", TODAY) == []


def test_heavy_rain_heat_and_frost():
    codes = {a.code: a for a in weather_alerts([day(0), day(1, precip_mm=80), day(2, tmax_c=45), day(3, tmin_c=1)])}
    assert codes["heavyRain"].severity == "danger" and codes["heavyRain"].params["mm"] == 80
    assert codes["heat"].severity == "danger"
    assert codes["frost"].severity == "danger"
    assert [a.code for a in weather_alerts([day(0, precip_mm=30)])] == ["rain"]


def test_past_days_are_ignored():
    assert weather_alerts([day(0, phase="past", precip_mm=120)]) == []


def test_yellow_rust_needs_cool_humid_winter_days_on_wheat():
    humid = [day(i, tmax_c=18, tmin_c=8, rh_mean_pct=88) for i in range(3)]
    assert [a.code for a in pest_alerts(humid, "Wheat", "Tillering", TODAY)] == ["yellowRust"]
    assert pest_alerts(humid, "Wheat", "Tillering", date(2026, 6, 1)) == []      # not in season
    assert pest_alerts(humid, "Wheat", "Harvest maturity", TODAY) == []         # too late to matter
    assert pest_alerts(humid, "Maize", "Vegetative", TODAY) == []


def test_price_move_at_nearest_mandi():
    rows = [{"market": "Surat", "district": "Surat", "arrival_date": "2026-01-09", "modal_price": 7200},
            {"market": "Surat", "district": "Surat", "arrival_date": "2026-01-02", "modal_price": 6000},
            {"market": "Rajkot", "district": "Rajkot", "arrival_date": "2026-01-09", "modal_price": 6000}]
    a = price_alert(rows, "Surat", TODAY)
    assert a and a.code == "priceUp" and a.params["pct"] == 20
    rows[0]["modal_price"] = 6300
    assert price_alert(rows, "Surat", TODAY) is None   # 5% is normal noise


def test_at_most_three_alerts_most_severe_first():
    days = [day(0, precip_mm=90, tmax_c=41), day(1, tmin_c=3), day(2, tmax_c=18, tmin_c=8, rh_mean_pct=90),
            day(3, tmax_c=18, tmin_c=8, rh_mean_pct=90)]
    alerts = build_alerts(days, "Wheat", "Tillering", TODAY)
    assert len(alerts) == 3 and alerts[0].severity == "danger"
