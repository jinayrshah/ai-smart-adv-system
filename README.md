# KhetMitra

*Your farm friend: farm advice for Indian smallholders, grounded in their own field.*

**Live app:** https://ai-smart-adv-system.vercel.app (tap "Try with a sample farm" to look around without signing up)

KhetMitra tells a farmer what to do this week on their own field: crop stage, when to irrigate, which crops suit the soil, weather, mandi prices, official IMD advice, and what is wrong with a sick leaf. Every number comes from real data and every answer cites its sources. When data is missing, the app says so instead of guessing.

| Today | Advisor | Prices | Weather |
|---|---|---|---|
| ![Today screen](docs/screenshots/today.png) | ![Advisor screen](docs/screenshots/advisor-answer.png) | ![Prices screen](docs/screenshots/prices.png) | ![Weather screen](docs/screenshots/weather.png) |

The same app in Hindi (every screen is available in English, Hindi, Marathi, Gujarati, Kannada and Telugu):

| आज (Today) | भाव (Prices) | खेत (Farm) |
|---|---|---|
| ![Today in Hindi](docs/screenshots/hi-today.png) | ![Prices in Hindi](docs/screenshots/hi-prices.png) | ![Farm in Hindi](docs/screenshots/hi-farm.png) |

## What a farmer gets

| Screen | What it does |
|---|---|
| **Today** | Crop stage on a season line (growing degree days), water advice from an FAO-56 water balance, 3-day rain, nearest mandi price, soil notes, this week's IMD agromet advice for the district, and alerts for heavy rain, heat, pest-friendly weather and big price moves |
| **Advisor** | One chat that knows the farm. Ask by typing or by voice, and hear the answer read aloud. Answers come from curated ICAR and state university guidance, IMD bulletins and Kisan Call Centre Q&A, with sources shown. A camera button checks a leaf photo. A Schemes view covers PM-KISAN, PMFBY, KCC and more |
| **Prices** | Mandi price trend, market comparison, margin and hold-or-sell calculators, any crop at any tracked mandi |
| **Weather** | 7 days past and 7 days ahead, fused from Open-Meteo, NASA POWER and OpenWeather, with field-work tips |
| **Farm** | Field, crop, soil and account. Farm setup shows which crops suit this field in each season, with reasons |

**Crops:** wheat, rice, cotton, soybean, maize, tomato, groundnut, onion, chilli, sugarcane.
**Languages:** English, Hindi, Marathi, Gujarati, Kannada, Telugu.

## Architecture

```
Browser (React + Vite + Tailwind, i18next)
   │
   ▼
Express server (server.ts) ── login, sessions, proxies /api/* ──┐
   (Vercel)                                                      ▼
                                                   FastAPI (backend/app, Render)
                                                   ├── agronomy engines: stage, water, soil,
                                                   │   climate, crop suitability, alerts
                                                   ├── advisor: hybrid RAG (pgvector + keyword),
                                                   │   number audit, leaf check, voice
                                                   └── data layers: mandi prices, weather fusion
                                                             │
                                Supabase Postgres + pgvector ◄┘
                                          ▲
              GitHub Actions jobs: mandi prices, weather, IMD bulletins, knowledge seeding, evals
```

- **AI:** Groq first, Gemini as fallback (`backend/app/core/llm.py`). Every number in an answer is checked against the farm's data and sources. If no AI is reachable, the answer is built from the computed farm data and labelled as such.
- **Leaf check:** Groq and Gemini vision look at the photo independently. If they agree, confidence is moderate; if not, the app says it is unsure and lists the alternatives.
- **Voice:** Groq Whisper for speech to text; the browser reads answers aloud.
- **Knowledge:** curated passages in `backend/knowledge/*.yaml` are loaded into Supabase by the `seed-knowledge` workflow.

More detail: [`docs/advisory/Architecture_Advisory.md`](docs/advisory/Architecture_Advisory.md) and [`docs/data-layer/Architecture_MarketData_Weather.md`](docs/data-layer/Architecture_MarketData_Weather.md).

## Run locally

1. Copy `.env.example` to `.env` and fill in at least `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `DATA_GOV_IN_KEY`, `GROQ_API_KEYS` and `JWT_SECRET`.
2. Run every file in `supabase/migrations/` in the Supabase SQL editor, in name order.
3. Backend (port 8000):
   ```bash
   cd backend && python3 -m venv .venv && .venv/bin/pip install -r requirements.txt && cd ..
   npm run dev:backend
   ```
4. Frontend (port 3000), in a second terminal:
   ```bash
   npm install
   npm run dev
   ```
5. Open http://localhost:3000 and create an account or try the sample farm.

Check that the AI works: `PYTHONPATH=backend backend/.venv/bin/python -m jobs.check_ai`. Every endpoint, port and curl example is in [`LOCAL_DEV_GUIDE.md`](LOCAL_DEV_GUIDE.md).

## Deploy

Frontend and Express on Vercel, FastAPI on Render, database on Supabase. Step by step, including secrets, the smoke test and uptime monitoring: [`docs/DEPLOY.md`](docs/DEPLOY.md).

Scheduled jobs (GitHub Actions, secrets `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `DATA_GOV_IN_KEY`, `OPENWEATHER_API_KEY`, `GEMINI_API_KEY`):

| Workflow | When (IST) | Job |
|---|---|---|
| `ingest-mandi` | 15:30 and 21:30 daily | New mandi prices from data.gov.in (needs an Indian network, see [`docs/DEPLOY.md`](docs/DEPLOY.md)) |
| `ingest-weather` | 4 times a day, plus a morning reconcile | Weather fusion, archive reconcile, NASA POWER check, crop stage recompute |
| `ingest-agromet` | Tuesday and Friday 16:43 | IMD district agromet bulletins for every farm district |
| `prune` | Weekly | Retention limits |
| `seed-knowledge` | On changes to `backend/knowledge/` | Loads curated guidance into Supabase |
| `evals` | Manual | Live smoke test, price back-test, advisory gold set |

## Tests and evals

```bash
cd backend && .venv/bin/python -m pytest -q     # backend unit tests
npx tsc --noEmit && npm run build              # frontend typecheck and build
npm run check:i18n                             # every UI string exists in all 6 languages
```

CI runs all of these on every pull request. Answer quality is measured by the `evals` workflow against the live app: a gold set of Kisan Call Centre style questions (`evals/gold_set.yaml`) and a 7-day price back-test. Results and method: [`docs/EVALS.md`](docs/EVALS.md). For expert review, `evals/kvk_grading_sheet.csv` lets a KVK scientist grade answers blind.

## Data sources

| Data | Source |
|---|---|
| Mandi prices | Agmarknet via data.gov.in |
| Weather | Open-Meteo, NASA POWER, OpenWeather |
| District agromet advice | IMD agromet bulletins |
| Soil | ISRIC SoilGrids, Soil Health Card ratings |
| Crop guidance | ICAR packages of practice, state agricultural universities, Kisan Call Centre Q&A |
| Crop parameters | FAO-56 crop coefficients and ICAR crop calendars (`backend/app/data/advisory/fixtures/crop_catalog.json`, each value with its source) |

## Adding a crop

Add its stages, Kc, soil, climate, seasons and water need to `crop_catalog.json` with sources, add guidance passages to a file in `backend/knowledge/`, add the crop name to every locale in `src/i18n/locales/`, and add a gold-set question to `evals/gold_set.yaml`.

## More

- [`docs/DEMO.md`](docs/DEMO.md): a 3-minute script for presenting the app
- [`docs/plan/IMPROVEMENT_PLAN.md`](docs/plan/IMPROVEMENT_PLAN.md): the improvement plan and what is left
- [`docs/ROADMAP_data_integrations.md`](docs/ROADMAP_data_integrations.md): future data sources and channels (WhatsApp, satellite crop health, groundwater, eNAM)
- [`docs/submission/`](docs/submission/): synopsis, presentation and diagrams
