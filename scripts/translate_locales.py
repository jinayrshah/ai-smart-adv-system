"""Fill keys missing from the non-English locale files with Gemini translations.

Usage: GEMINI_API_KEY=... python scripts/translate_locales.py [hi mr ...]
Only keys that exist in en.json and are missing from a locale are translated; existing
translations are never touched. Every {{placeholder}} must survive, or the key is skipped.
Output is machine translation: have a native speaker review it (see docs).
"""
import json, os, re, sys, time, urllib.request
from pathlib import Path

LOCALES = Path(__file__).resolve().parents[1] / "src" / "i18n" / "locales"
NAMES = {"hi": "Hindi", "mr": "Marathi", "gu": "Gujarati", "kn": "Kannada", "te": "Telugu"}
MODELS = ["gemini-flash-latest", "gemini-flash-lite-latest"]
PH = re.compile(r"\{\{\s*\w+\s*\}\}")


def flat(d, p=""):
    for k, v in d.items():
        if isinstance(v, dict):
            yield from flat(v, p + k + ".")
        else:
            yield p + k, v


def put(d, key, value):
    *path, last = key.split(".")
    for part in path:
        d = d.setdefault(part, {})
    d[last] = value


def ordered_like(src, ref):
    """Return src with keys in en.json order (extra keys kept at the end)."""
    out = {}
    for k, v in ref.items():
        if k in src:
            out[k] = ordered_like(src[k], v) if isinstance(v, dict) and isinstance(src[k], dict) else src[k]
    for k, v in src.items():
        out.setdefault(k, v)
    return out


def gemini(prompt: str) -> dict:
    body = json.dumps({
        "contents": [{"role": "user", "parts": [{"text": prompt}]}],
        "generationConfig": {"temperature": 0.2, "responseMimeType": "application/json"},
    }).encode()
    last = None
    for model in MODELS:
        for attempt in range(3):
            req = urllib.request.Request(
                f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
                data=body, headers={"Content-Type": "application/json", "x-goog-api-key": os.environ["GEMINI_API_KEY"]})
            try:
                with urllib.request.urlopen(req, timeout=120) as r:
                    data = json.load(r)
                text = data["candidates"][0]["content"]["parts"][0]["text"]
                return json.loads(text)
            except Exception as exc:  # noqa: BLE001
                last = exc
                time.sleep(4 * (attempt + 1))
    raise RuntimeError(f"Gemini failed: {last}")


def translate(lang: str, items: dict, examples: dict) -> dict:
    prompt = f"""Translate the UI strings of KhetMitra, a farm advice app for Indian smallholder farmers, from English into {NAMES[lang]}.

Rules:
- Simple, everyday {NAMES[lang]} a farmer understands; use the common spoken word for farm terms (mandi, quintal, APMC may stay as they are commonly used).
- Keep every {{{{placeholder}}}} exactly as written, untranslated. Keep ₹, numbers, %, units (mm, kg, qtl, °C), brand and dataset names (KhetMitra, Agmarknet, data.gov.in, DES, WDRA, ERA5-Land, KVK, IQR, C2) as they are.
- Keep punctuation like trailing colons, ellipses and parentheses.
- Match the terminology of these existing translations from the same app: {json.dumps(examples, ensure_ascii=False)}

Return only a JSON object mapping each key to its translation, with exactly these keys:
{json.dumps(items, ensure_ascii=False, indent=0)}"""
    return gemini(prompt)


def main(langs):
    en = json.loads((LOCALES / "en.json").read_text())
    en_flat = dict(flat(en))
    failed = 0
    for lang in langs:
        path = LOCALES / f"{lang}.json"
        loc = json.loads(path.read_text())
        have = dict(flat(loc))
        todo = {k: v for k, v in en_flat.items() if k not in have}
        examples = {k: have[k] for k in list(have)[:80] if k.startswith(("crops.", "mk.", "today.", "farm.", "wx."))}
        print(f"{lang}: {len(todo)} keys to translate", flush=True)
        keys = list(todo)
        for i in range(0, len(keys), 50):
            batch = {k: todo[k] for k in keys[i:i + 50]}
            out = translate(lang, batch, examples)
            for k, src in batch.items():
                tr = out.get(k)
                if not isinstance(tr, str) or not tr.strip() or sorted(PH.findall(tr)) != sorted(PH.findall(src)):
                    print(f"  skipped {k}: {tr!r}", flush=True)
                    failed += 1
                    continue
                put(loc, k, tr.strip())
            path.write_text(json.dumps(ordered_like(loc, en), ensure_ascii=False, indent=2) + "\n")
            print(f"  {lang}: {min(i + 50, len(keys))}/{len(keys)}", flush=True)
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:] or list(NAMES)))
