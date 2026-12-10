"""
Farm alerts for the Today screen: forecast weather hazards, weather that favours a
known pest or disease of the farm's crop, and a big weekly mandi price move.

Rule-based and deterministic, so every alert can say exactly why it fired.
Thresholds: IMD rainfall categories (heavy >= 64.5 mm/day) and heat/cold
guidance; pest weather windows from ICAR crop protection advisories.
"""

from __future__ import annotations

from datetime import date, timedelta
from typing import Any, Literal

from pydantic import BaseModel

Severity = Literal["danger", "warn", "info"]
_RANK = {"danger": 0, "warn": 1, "info": 2}
MAX_ALERTS = 3


class FarmAlert(BaseModel):
    code: str                      # stable id, also the i18n key suffix (alert.<code>)
    kind: Literal["weather", "pest", "price"]
    severity: Severity
    title: str
    message: str
    params: dict[str, Any] = {}
    date: str | None = None
    source: str


def _get(d: Any, k: str):
    return d.get(k) if isinstance(d, dict) else getattr(d, k, None)


def _day(d: Any) -> str:
    """'12 Jan' for a forecast day (the message is read by farmers, not machines)."""
    raw = str(_get(d, "date") or "")[:10]
    try:
        return date.fromisoformat(raw).strftime("%-d %b")
    except ValueError:
        return raw


def _upcoming(days: list[Any], n: int = 5) -> list[Any]:
    return [d for d in days if _get(d, "phase") in ("today", "future")][:n]


def weather_alerts(days: list[Any]) -> list[FarmAlert]:
    out: list[FarmAlert] = []
    nxt = _upcoming(days, 5)

    rainy = [(d, _get(d, "precip_mm") or 0.0) for d in nxt]
    heavy = next(((d, mm) for d, mm in rainy if mm >= 64.5), None)
    if heavy:
        d, mm = heavy
        out.append(FarmAlert(
            code="heavyRain", kind="weather", severity="danger", date=_get(d, "date"),
            params={"mm": round(mm), "date": _get(d, "date")},
            title="Heavy rain forecast",
            message=f"About {round(mm)} mm of rain is forecast on {_day(d)}. Clear field drains, hold fertiliser and "
                    "pesticide sprays, and harvest or cover any mature produce.",
            source="IMD rainfall categories; forecast for your field",
        ))
    else:
        wet = next(((d, mm) for d, mm in rainy[:3] if mm >= 25), None)
        if wet:
            d, mm = wet
            out.append(FarmAlert(
                code="rain", kind="weather", severity="warn", date=_get(d, "date"),
                params={"mm": round(mm), "date": _get(d, "date")},
                title="Rain in the next 3 days",
                message=f"About {round(mm)} mm of rain is forecast on {_day(d)}. Delay spraying and fertiliser, "
                        "because rain will wash them off.",
                source="Forecast for your field",
            ))

    tmax = max(((_get(d, "tmax_c"), d) for d in nxt if _get(d, "tmax_c") is not None), default=None, key=lambda x: x[0])
    if tmax and tmax[0] >= 40:
        t, d = tmax
        out.append(FarmAlert(
            code="heat", kind="weather", severity="danger" if t >= 44 else "warn", date=_get(d, "date"),
            params={"t": round(t), "date": _get(d, "date")},
            title="Very hot days ahead",
            message=f"Up to {round(t)}°C is forecast ({_day(d)}). Give light, frequent irrigation in the evening, "
                    "keep mulch on the soil, and do not spray in the afternoon heat.",
            source="IMD heatwave guidance; forecast for your field",
        ))

    tmin = min(((_get(d, "tmin_c"), d) for d in nxt if _get(d, "tmin_c") is not None), default=None, key=lambda x: x[0])
    if tmin and tmin[0] <= 4:
        t, d = tmin
        out.append(FarmAlert(
            code="frost", kind="weather", severity="danger" if t <= 2 else "warn", date=_get(d, "date"),
            params={"t": round(t), "date": _get(d, "date")},
            title="Frost risk",
            message=f"Night temperature may fall to {round(t)}°C ({_day(d)}). Give a light irrigation in the evening "
                    "and cover nursery or young plants; frost damage is worst on clear, calm nights.",
            source="ICAR cold-wave advisories; forecast for your field",
        ))
    return out


# (crop, code, test(day) -> bool, months or None, title, message)
def _mean(d):
    lo, hi = _get(d, "tmin_c"), _get(d, "tmax_c")
    return None if lo is None or hi is None else (lo + hi) / 2


def _humid(d, rh=85.0):
    return (_get(d, "rh_mean_pct") or 0) >= rh or (_get(d, "precip_mm") or 0) >= 2


_PEST_RULES = [
    ("wheat", "yellowRust",
     lambda d: _mean(d) is not None and 8 <= _mean(d) <= 20 and _humid(d, 80), {12, 1, 2, 3},
     "Weather suits yellow rust",
     "Cool, humid days favour yellow rust in wheat. Walk the field and look for yellow powdery stripes on leaves; "
     "at the first patches spray propiconazole 25 EC at 1 ml per litre."),
    ("rice", "riceBlast",
     lambda d: _get(d, "tmin_c") is not None and 19 <= _get(d, "tmin_c") <= 27 and _humid(d, 85), None,
     "Weather suits rice blast",
     "Warm nights with high humidity favour blast. Look for eye-shaped grey spots with brown edges; avoid extra "
     "nitrogen, and if spots appear spray tricyclazole 75 WP at 0.6 g per litre."),
    ("tomato", "lateBlight",
     lambda d: _mean(d) is not None and 10 <= _mean(d) <= 25 and _humid(d, 85), None,
     "Weather suits late blight",
     "Cool, wet weather favours late blight in tomato. Look for dark water-soaked patches on leaves and stems; "
     "spray mancozeb 75 WP at 2.5 g per litre as protection before the rain."),
    ("cotton", "suckingPests",
     lambda d: (_get(d, "tmax_c") or 0) >= 35 and 0 < (_get(d, "rh_mean_pct") or 100) < 55, None,
     "Hot, dry spell: check for whitefly and jassid",
     "Hot, dry weather builds up whitefly and jassid. Check the underside of 20 leaves; act only above 6 to 8 "
     "whiteflies or 2 to 3 jassid nymphs per leaf."),
]


def pest_alerts(days: list[Any], crop: str | None, stage_name: str | None, today: date) -> list[FarmAlert]:
    if not crop:
        return []
    stage = (stage_name or "").lower()
    if any(w in stage for w in ("harvest", "maturity", "mature")):
        return []
    nxt = _upcoming(days, 5)
    out = []
    for rule_crop, code, test, months, title, message in _PEST_RULES:
        if crop.lower() != rule_crop or (months and today.month not in months):
            continue
        hits = [d for d in nxt if test(d)]
        if len(hits) >= 2:
            out.append(FarmAlert(code=code, kind="pest", severity="warn", date=_get(hits[0], "date"),
                                 params={"days": len(hits)}, title=title, message=message,
                                 source="ICAR crop protection advisories; forecast for your field"))
    return out


def price_alert(rows: list[dict[str, Any]], district: str | None, today: date, threshold_pct: float = 15.0) -> FarmAlert | None:
    """Big change in the modal price at the nearest reporting mandi over about a week."""
    rows = [r for r in rows if r.get("modal_price") and r.get("arrival_date") and r.get("market")]
    if not rows:
        return None
    local = [r for r in rows if district and (r.get("district") or "").lower() == district.lower()] or rows
    latest = max(local, key=lambda r: str(r["arrival_date"]))
    market = latest["market"]
    last_day = date.fromisoformat(str(latest["arrival_date"])[:10])
    older = [r for r in rows if r["market"] == market
             and 6 <= (last_day - date.fromisoformat(str(r["arrival_date"])[:10])).days <= 10]
    if not older:
        return None
    base = max(older, key=lambda r: str(r["arrival_date"]))
    old_p, new_p = float(base["modal_price"]), float(latest["modal_price"])
    pct = (new_p - old_p) / old_p * 100
    if abs(pct) < threshold_pct or last_day < today - timedelta(days=10):
        return None
    word = "risen" if pct > 0 else "fallen"
    return FarmAlert(
        code="priceUp" if pct > 0 else "priceDown", kind="price", severity="info", date=str(latest["arrival_date"])[:10],
        params={"pct": round(abs(pct)), "market": market, "from": round(old_p), "to": round(new_p)},
        title=f"Price has {word} {round(abs(pct))}% in a week",
        message=f"Modal price at {market} has {word} from ₹{round(old_p):,} to ₹{round(new_p):,} per quintal in about a week. "
                "Weekly swings often reverse, so compare nearby mandis before deciding when to sell.",
        source="Agmarknet mandi reports",
    )


def build_alerts(days: list[Any], crop: str | None, stage_name: str | None, today: date,
                 price_rows: list[dict[str, Any]] | None = None, district: str | None = None) -> list[FarmAlert]:
    alerts = weather_alerts(days) + pest_alerts(days, crop, stage_name, today)
    p = price_alert(price_rows or [], district, today)
    if p:
        alerts.append(p)
    alerts.sort(key=lambda a: _RANK[a.severity])
    return alerts[:MAX_ALERTS]
