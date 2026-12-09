"""Run evals/gold_set.yaml against a live KhetMitra API without promptfoo.

  cd backend && python -m evals.run_advisory_evals --api https://smart-agri-api-xxxx.onrender.com
Writes a markdown table (pass/fail, confidence, sources) to stdout and --out.
"""
from __future__ import annotations

import argparse
import time
from datetime import date, timedelta
from pathlib import Path

import httpx
import yaml

GOLD = Path(__file__).resolve().parents[2] / "evals" / "gold_set.yaml"


def check(answer: str, asserts: list[dict]) -> list[str]:
    """Return the failed checks (empty = pass)."""
    low = answer.lower()
    failed = []
    for a in asserts:
        vals = a["value"] if isinstance(a["value"], list) else [a["value"]]
        if a["type"] == "icontains-any" and not any(str(v).lower() in low for v in vals):
            failed.append(f"mentions none of {vals[:3]}...")
        elif a["type"] == "not-icontains" and any(str(v).lower() in low for v in vals):
            failed.append(f"mentions {vals}")
    return failed


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--api", required=True)
    ap.add_argument("--out", default="")
    ap.add_argument("--pause", type=float, default=2.0)
    a = ap.parse_args()
    cases = yaml.safe_load(GOLD.read_text())
    sowing = (date.today() - timedelta(days=60)).isoformat()
    rows, passed = [], 0
    with httpx.Client(timeout=120) as http:
        http.get(f"{a.api}/health", timeout=120)  # wake a sleeping free Render service
        for c in cases:
            body = {**c["vars"], "language": "en", "lat": 19.99, "lon": 73.79,
                    "soil_type": "black", "sowing_date": sowing}
            try:
                r = http.post(f"{a.api}/api/advisory/ask", json=body)
                r.raise_for_status()
                j = r.json()
                fails = check(j.get("response", ""), c["assert"])
                conf, nsrc, model = j.get("confidence"), len(j.get("sources") or []), j.get("generated_by")
            except Exception as exc:
                fails, conf, nsrc, model = [f"request failed: {exc}"[:120]], "-", 0, "-"
            passed += not fails
            rows.append(f"| {c['description']} | {'PASS' if not fails else 'FAIL'} | {conf} | {nsrc} | {model} | {'; '.join(fails)} |")
            time.sleep(a.pause)
    text = "\n".join([
        "# Advisory gold-set eval", "",
        f"**{passed}/{len(cases)} passed** against {a.api} on {date.today()}.", "",
        "| Case | Result | Confidence | Sources | Model | Why it failed |", "|---|---|---|---|---|---|", *rows, ""])
    print(text)
    if a.out:
        Path(a.out).write_text(text)


if __name__ == "__main__":
    main()
