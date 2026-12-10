# Graph Report - ai-smart-adv-system  (2026-12-10)

## Corpus Check
- 274 files · ~212,134 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: .css 3, (none) 2, .csv 2)

## Summary
- 2811 nodes · 6580 edges · 173 communities (126 shown, 47 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 392 edges (avg confidence: 0.89)
- Token cost: 592,035 input · 0 output

## Graph Freshness
- Built from commit: `2dc55dbc`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- json
- schemes.py
- steps
- Architecture — Mandi Price + Weather Data Layer
- FarmerRepository
- package.json
- Mandi Live Data Sources
- .fetch
- generate_text
- ingest_document.py
- App.tsx
- fuse_range
- logging
- series.py
- ReferenceRepository
- steps
- assemble_advisory_context
- alerts.py
- Farm Diagnostic & Schemes UI
- speech.py
- Arva Design System
- End-to-End Improvement Plan
- retrieve
- Weather Ingest Workflow
- Auth Portal & Onboarding UI
- Ops Health Service
- steps
- context/service.py
- routes/market.py
- CI Pipeline
- Mandi Name Canonicalizer
- Phase 0 Reconnaissance Report — Mandi Price + Weather Data Layer
- main.py
- calculate_irrigation_need
- datetime
- LocationsRepository
- today_ist
- generator.py
- price_backtest.py
- TodayView.tsx
- OpenMeteoClient
- test_accuracy_upgrades.py
- Project Overview & Sources
- get_settings
- fusion.yaml
- MarketDataView.tsx
- _Query
- Tracked Scope & Recon
- test_advisory_engines.py
- rate_limit.py
- Data Integrations Roadmap
- test_disease_detector.py
- LOCAL_DEV_GUIDE
- disease_detector.py
- _is_tracked_scope
- BM25 Lexical Retrieval
- test_advisor_history.py
- TypeScript Config
- documents
- Agronomy Reference Repo
- Implementation Plan v2 — Mandi Price + Weather Data Layer
- body
- WeatherRepository
- mandi/repository.py
- Weather Strip UI
- re
- Mandi Ingest Workflow
- deps.py
- screenshots.yml
- test_api_market.py
- server.ts
- embeddings.py
- RagRepository
- MandiExplore.tsx
- Architecture — Personalized Crop Advisory Layer
- prune.yml
- WeatherService
- AdvisoryQueryRepository
- .__init__
- insight.py
- ask.py
- test_api_weather.py
- Market Signal Rules
- PriceTrendChart.tsx
- WeatherDay
- dependencies
- services
- train_disease_model.py
- Backend Python Requirements
- llm.py
- review_advisory_feedback.py
- crop_suitability.py
- steps
- i18n Locales
- is_stale_data
- Mandi pipeline (canonicalize, validate, reconcile, aggregate)
- documents
- Mandi Tier B watch list and graduation (LRU cap 300)
- DiseaseDetector
- voice.py
- 3. High-Priority Working Combinations with 2 Reports (115 Mandis)
- generate_text
- TestSearchEndpoint
- All mandi sources share the Agmarknet origin
- MarketSearchResponse
- auth.py
- Vercel Config
- compute_agro_metrics
- vite
- Deploying
- This is to certify that following students:
- scripts
- GeminiKeyPool
- check-locales.mjs
- Open-Meteo (PRIMARY weather source)
- MandiRecord
- numpy
- Settings
- json
- Mandi Price History Coverage Report
- KhetMitra: 3-minute demo
- test_groq_provider.py
- datetime
- KhetMitra evaluation results
- SlidingWindowRateLimiter
- Growth-stage engine (Growing Degree Days)
- documents
- test_data_sources.py
- get_market_weather_context
- AdvisoryContext object
- test_context_endpoint_registered
- AGENTS.md Workspace Rules
- Disease detection (MobileNetV2 on PlantVillage)
- take-screenshots.mjs
- jsonwebtoken
- RAG knowledge pipeline (pgvector)
- farmer_profile table
- Crop margin calculator (DES Cost of Cultivation)
- conftest.py
- test_weather_search_endpoint
- get
- Implementation Plan — Personalized Crop Advisory Layer
- Agro metrics (rain_7d, rain_30d, dry_spell_days, anomalies)
- index.html SPA Entry
- search_locations

## God Nodes (most connected - your core abstractions)
1. `Architecture — Mandi Price + Weather Data Layer` - 79 edges
2. `today_ist()` - 66 edges
3. `FarmerRepository` - 63 edges
4. `MandiRepository` - 54 edges
5. `WeatherService` - 52 edges
6. `get_settings()` - 52 edges
7. `MandiRecord` - 48 edges
8. `WeatherDay` - 40 edges
9. `WeatherRepository` - 38 edges
10. `get_supabase_client()` - 38 edges

## Surprising Connections (you probably didn't know these)
- `Where things stand (checked 2026-11-16)` --references--> `FarmerRepository`  [INFERRED]
  docs/plan/IMPROVEMENT_PLAN.md → backend/app/data/farmer/repository.py
- `Phase 1: Security fixes (about 2 days, highest value)` --references--> `require_self_or_dev()`  [INFERRED]
  docs/plan/IMPROVEMENT_PLAN.md → backend/app/core/auth.py
- `4. GitHub Actions secrets (data jobs)` --references--> `load_ceda_csv()`  [INFERRED]
  docs/DEPLOY.md → backend/jobs/load_ceda_csv.py
- `Gaps are gaps (date spine with nulls, no interpolation)` --references--> `generate_date_spine()`  [INFERRED]
  docs/data-layer/Architecture_MarketData_Weather.md → backend/app/data/mandi/series.py
- `Disease detection (MobileNetV2 on PlantVillage)` --implements--> `DiseaseDetector`  [INFERRED]
  docs/advisory/Architecture_Advisory.md → backend/app/domain/advisory/disease_detector.py

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Precision Agronomy Calculation Engines** — readme_growth_stage_engine, readme_water_requirement_engine, readme_soil_suitability_engine, readme_climate_tolerance_engine, readme_farmer_context_assembly [EXTRACTED 1.00]
- **Compute→Retrieve→Generate grounded advisory flow** — docs_advisory_architecture_advisory_growth_stage_engine_gdd, docs_advisory_architecture_advisory_water_requirement_engine, docs_advisory_architecture_advisory_soil_suitability_engine, docs_advisory_architecture_advisory_climate_suitability_engine, docs_advisory_architecture_advisory_rag_pipeline, docs_advisory_architecture_advisory_advisorycontext, docs_advisory_architecture_advisory_advisory_prompt, docs_advisory_architecture_advisory_hallucination_controls [EXTRACTED 1.00]
- **Arva named UI components** — design_pill_cta_button, design_pill_outline_button, design_pill_nav_element, design_get_in_touch_pill, design_full_bleed_hero, design_lime_marquee_strip, design_pastel_quilt_card, design_forest_section_banner, design_input_field, design_header_logo_lockup, design_section_divider_header, design_partner_logo_card, design_footer_forest [EXTRACTED 1.00]
- **Mandi source priority chain (datagov 100 > agmarknet 80 > CEDA 50 > Kaggle 10)** — docs_data_layer_architecture_marketdata_weather_datagov_live_feed, docs_data_layer_architecture_marketdata_weather_agmarknet_pkg, docs_data_layer_architecture_marketdata_weather_ceda, docs_data_layer_architecture_marketdata_weather_kaggle_seed, docs_data_layer_architecture_marketdata_weather_priority_reconciliation [EXTRACTED 1.00]
- **Legacy-to-Target Migration Mapping** — docs_data_layer_recon_legacy_datagov_fetcher, docs_data_layer_recon_legacy_history_json, docs_data_layer_recon_legacy_openweather_service, docs_data_layer_recon_recharts_chart_library, docs_data_layer_recon_existing_target_mapping [EXTRACTED 1.00]
- **PoP-sourced crop reference tables** — docs_advisory_architecture_advisory_crop_stage_norms, docs_advisory_architecture_advisory_crop_kc_reference, docs_advisory_architecture_advisory_crop_soil_suitability, docs_advisory_architecture_advisory_crop_climate_suitability, docs_advisory_implementationplan_advisory_manual_pop_extraction [INFERRED 0.85]

## Communities (173 total, 47 thin omitted)

### Community 1 - "schemes.py"
Cohesion: 0.07
Nodes (18): ask_government_scheme(), list_government_schemes(), search_government_schemes(), answer_scheme_query(), get_all_schemes(), get_scheme_by_code(), AdvisorySource, GovernmentScheme (+10 more)

### Community 2 - "steps"
Cohesion: 0.07
Nodes (29): concurrency, cancel-in-progress, group, description, required, GEMINI_API_KEY, IMD_AGROMET_PDF_URL, SUPABASE_SERVICE_ROLE_KEY (+21 more)

### Community 3 - "Architecture — Mandi Price + Weather Data Layer"
Cohesion: 0.09
Nodes (26): Architecture_Advisory.md, Architecture_Frontend.md, Attribution and licensing (Agmarknet, CEDA, Open-Meteo, NASA POWER CC BY 4.0), /api/context/market-weather descriptive signals, Architecture — Mandi Price + Weather Data Layer, e-NAM (not usable), Environment variables (SUPABASE_URL, DATA_GOV_IN_KEY, OPENWEATHER_API_KEY, ...), config/fusion.yaml (primary order, validators, tolerances, IMD rain buckets) (+18 more)

### Community 4 - "FarmerRepository"
Cohesion: 0.07
Nodes (43): add_farm_crop(), _assert_owns_farmer(), create_farm(), create_farmer_profile(), get_farm(), get_farmer_profile(), get_farmer_repo(), list_farm_crops() (+35 more)

### Community 5 - "package.json"
Cohesion: 0.14
Nodes (19): devDependencies, autoprefixer@^10.4.21, tailwindcss@^4.1.14, @tailwindcss/typography@^0.5.20, tsx@^4.21.0, @types/express@^4.17.21, @types/node@^22.14.0, typescript@~5.8.2 (+11 more)

### Community 6 - "Mandi Live Data Sources"
Cohesion: 0.10
Nodes (12): fetch_with_retry(), ProviderError, ProviderHTTPError, ProviderQuotaError, ProviderTimeout, DatagovLiveSource, _get_field(), _parse_price() (+4 more)

### Community 7 - ".fetch"
Cohesion: 0.19
Nodes (4): ProviderSchemaError, AgmarknetPkgSource, _parse_float(), split_date_range()

### Community 8 - "generate_text"
Cohesion: 0.26
Nodes (5): detect_source_language(), is_indic_text(), llm_translate(), _numbers(), translate_to_english()

### Community 9 - "ingest_document.py"
Cohesion: 0.11
Nodes (14): get_rag_repo(), _district_bulletin(), chunk_text_semantically(), detect_crop_in_text(), detect_doc_type(), extract_text_per_page(), ingest_document(), seed_core_schemes_and_advisories() (+6 more)

### Community 10 - "App.tsx"
Cohesion: 0.07
Nodes (46): AdvisorView, App(), AppContent(), FarmerOnboardingModal, FarmView, MandiExplore, MarketDataView, TabLoading() (+38 more)

### Community 11 - "fuse_range"
Cohesion: 0.14
Nodes (4): compute_growth_stage(), fuse_range(), load_fusion_config(), test_reconcile_recent_replaces_recent_with_archive_and_refuses()

### Community 12 - "logging"
Cohesion: 0.11
Nodes (16): check_soil(), get_farm_diagnostic(), get_agronomy_repo(), check_soil_suitability(), AgronomyDiagnosticResponse, ClimateVerdict, CropClimateSuitability, CropKcReference (+8 more)

### Community 13 - "series.py"
Cohesion: 0.16
Nodes (17): get_latest_prices(), get_price_trend(), get_repo(), list_markets_for_state(), now_utc_iso(), build_market_trend(), _median(), merge_alias_days() (+9 more)

### Community 15 - "steps"
Cohesion: 0.08
Nodes (25): concurrency, cancel-in-progress, group, GEMINI_API_KEY, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_URL, jobs, run (+17 more)

### Community 16 - "assemble_advisory_context"
Cohesion: 0.11
Nodes (13): audit_number_grounding(), compute_advisory_confidence(), extract_context_numbers(), _walk(), extract_numbers_from_text(), assemble_advisory_context(), RetrievedChunk, test_advisory_ask_api_endpoint() (+5 more)

### Community 17 - "alerts.py"
Cohesion: 0.20
Nodes (17): build_alerts(), _day(), FarmAlert, _get(), _humid(), _mean(), pest_alerts(), price_alert() (+9 more)

### Community 18 - "Farm Diagnostic & Schemes UI"
Cohesion: 0.06
Nodes (45): AdvisorView(), CONFIDENCE_KEY, CONFIDENCE_TONE, Diagnosis(), Msg, suggestions(), CATEGORY_LABELS, GovernmentSchemesCard() (+37 more)

### Community 19 - "speech.py"
Cohesion: 0.22
Nodes (3): _post(), test_transcribe_passes_language_and_returns_text(), test_transcribe_without_key_is_503()

### Community 20 - "Arva Design System"
Cohesion: 0.09
Nodes (31): Agent Prompt Guide, Arva Style Reference (DESIGN.md), Bone #f1efdf canvas, Border Radius tokens, CSS Custom Properties (:root), Footer (Forest), Forest Ink #07503f, Forest Section Banner (+23 more)

### Community 21 - "End-to-End Improvement Plan"
Cohesion: 0.12
Nodes (15): Decisions the owner needs to make, End-to-End Improvement Plan, Ground rules for the executor, Order and effort at a glance, Phase 0: Get CI green and remove risky leftovers (about 1 day), Phase 1: Security fixes (about 2 days, highest value), Phase 2: Repo hygiene (about half a day), Phase 3: Backend quality and reliability (3 to 4 days) (+7 more)

### Community 22 - "retrieve"
Cohesion: 0.25
Nodes (4): retrieve(), test_curated_passages_are_retrieved(), test_in_scope_retrieval_relevance(), test_out_of_scope_query_distinguishable()

### Community 23 - "Weather Ingest Workflow"
Cohesion: 0.06
Nodes (31): concurrency, cancel-in-progress, group, OPENWEATHER_API_KEY, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_URL, job, default (+23 more)

### Community 24 - "Auth Portal & Onboarding UI"
Cohesion: 0.07
Nodes (38): CROPS, currentSeason(), FarmerOnboardingModal(), IRRIGATION, Loc, Props, SEASONS, SOIL_TYPES (+30 more)

### Community 25 - "Ops Health Service"
Cohesion: 0.12
Nodes (10): get_data_layer_health(), get_ops_service(), OpsService, DatabaseHealthInfo, HealthDataResponse, JobHealthInfo, test_health_data_endpoint_structure(), test_health_flips_to_degraded_when_job_artificially_stale() (+2 more)

### Community 26 - "steps"
Cohesion: 0.06
Nodes (34): default, description, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_URL, api, run_advisory, site, jobs (+26 more)

### Community 27 - "context/service.py"
Cohesion: 0.38
Nodes (8): get_context_service(), ContextService, ContextMarketWeatherResponse, PriceContextBlock, SignalDetail, WeatherContextBlock, test_context_market_weather_mocked(), test_context_service_rule_evaluation_and_capping()

### Community 28 - "routes/market.py"
Cohesion: 0.11
Nodes (13): get_calculator_service(), get_crop_margin(), get_market_insight_route(), get_storage_estimate(), CalculatorService, MarginEstimateResponse, StorageEstimateResponse, test_calculator_service_direct() (+5 more)

### Community 29 - "CI Pipeline"
Cohesion: 0.08
Nodes (28): name, runs-on, steps, timeout-minutes, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_URL, name, runs-on (+20 more)

### Community 30 - "Mandi Name Canonicalizer"
Cohesion: 0.16
Nodes (11): Canonicalizer, clean_string(), normalize_lookup_key(), MandiSource, CropScope, TrackedScope, get_mock_scope(), test_canonicalize_commodity_aliases() (+3 more)

### Community 31 - "Phase 0 Reconnaissance Report — Mandi Price + Weather Data Layer"
Cohesion: 0.22
Nodes (9): Phase 0 — Reconnaissance, Phase 0 Reconnaissance Report — Mandi Price + Weather Data Layer, Backend & Deployment Environment, Hardcoded Offset 0 Pagination Gap, Legacy data.gov.in Fetcher (server.ts /api/market), Legacy Market History JSON (data/market_price_history.json), Legacy OpenWeatherMap Usage, Recharts Chart Library (+1 more)

### Community 32 - "main.py"
Cohesion: 0.13
Nodes (5): health(), health_db(), ready(), request_id_middleware(), unhandled_error()

### Community 33 - "calculate_irrigation_need"
Cohesion: 0.23
Nodes (14): application_efficiency(), calculate_irrigation_need(), _cap(), _confidence_of(), effective_rain(), _f(), _forecast(), _seven_day_advice() (+6 more)

### Community 34 - "datetime"
Cohesion: 0.12
Nodes (13): fuse_day(), get_rain_bucket(), phase_key(), select_best_row_for_source(), within_tolerance(), test_case_a_all_agree_yields_high_confidence(), test_case_b_precip_mismatch_yields_low_confidence(), test_case_c_primary_missing_yields_fallback_degraded_medium() (+5 more)

### Community 35 - "LocationsRepository"
Cohesion: 0.22
Nodes (3): LocationsRepository, run_build_locations(), run_verify_locations()

### Community 36 - "today_ist"
Cohesion: 0.05
Nodes (28): today_ist(), clean_market_name(), chunk_list(), filter_market_rows(), MandiRepository, market_key(), _enforce_lru_cap(), get_market_search() (+20 more)

### Community 37 - "generator.py"
Cohesion: 0.11
Nodes (18): describe_weather_code(), check_climate_suitability(), AdvisoryContext, build_system_prompt(), _citation(), _computed(), _current_weather(), generate_advisory_response() (+10 more)

### Community 38 - "price_backtest.py"
Cohesion: 0.23
Nodes (12): backtest_series(), load_from_supabase(), main(), mape(), _price_on_or_before(), report(), summarize(), _series() (+4 more)

### Community 39 - "TodayView.tsx"
Cohesion: 0.13
Nodes (24): react, Props, Fact, HowWeKnow(), Skeleton(), ACTION_TONE, actionTitle(), ALERT_TONE (+16 more)

### Community 40 - "OpenMeteoClient"
Cohesion: 0.18
Nodes (3): OpenMeteoClient, test_open_meteo_parse_forecast_and_recent(), test_open_meteo_parse_spread()

### Community 41 - "test_accuracy_upgrades.py"
Cohesion: 0.10
Nodes (23): current_growth_stage(), daily_gdd(), translate_from_english(), _history(), _onboard(), _summary(), test_calendar_fallback_does_not_invent_gdd(), test_daily_gdd_upper_cutoff() (+15 more)

### Community 42 - "Project Overview & Sources"
Cohesion: 0.15
Nodes (14): README, Climate Thermal Tolerance Engine, Crop Margin Calculator (DES C2, A2+FL), Deep-6 Crops (Wheat, Rice, Cotton, Maize, Sugarcane, Potato), MobileNetV2 Disease Detection & Treatment Linking, Express Proxy + Vite Frontend (Port 3000), Farmer Context Assembly, Feedback Loop & Safety Audit (advisory_queries) (+6 more)

### Community 43 - "get_settings"
Cohesion: 0.11
Nodes (15): get_settings(), _farm_for(), test_ask_rejects_other_farmer_id(), test_ask_rejects_other_farmers_farm(), test_diagnostic_rejects_other_farmer(), test_diagnostic_requires_sign_in_when_auth_on(), test_disease_check_rejects_large_upload(), _make_jwt() (+7 more)

### Community 44 - "fusion.yaml"
Cohesion: 0.09
Nodes (21): abs_mm, bucket_mismatch_is_disagreement, rel, primary_order, future, past_archive, past_recent, today (+13 more)

### Community 45 - "MarketDataView.tsx"
Cohesion: 0.08
Nodes (51): lucide-react, react-i18next, DataFooter(), DataFooterProps, daysAgo(), MandiAutocomplete(), MandiAutocompleteProps, CompareSlot (+43 more)

### Community 47 - "Tracked Scope & Recon"
Cohesion: 0.10
Nodes (21): crops, aliases, display, key, Lasalgaon, market_aliases, Maharashtra, priority_markets (+13 more)

### Community 48 - "test_advisory_engines.py"
Cohesion: 0.09
Nodes (10): test_api_advisory_endpoints(), test_climate_suitability_verdicts(), test_farm_diagnostic_endpoint(), test_growth_stage_calendar_fallback(), test_growth_stage_engine_gdd_calculation(), test_growth_stage_unmapped_crop_fails_loudly(), test_soil_suitability_compliant_returns_empty_list(), test_soil_suitability_flags_mismatch_and_ph() (+2 more)

### Community 49 - "rate_limit.py"
Cohesion: 0.13
Nodes (4): client_ip_from_request(), _has_proxy_secret(), RateLimitMiddleware, test_forwarded_for_trusted_only_with_proxy_secret()

### Community 50 - "Data Integrations Roadmap"
Cohesion: 0.15
Nodes (12): 1. WhatsApp advisor with voice (M), 2. IMD district weather warnings as push alerts (S-M), 3. Sentinel-2 field health (NDVI) alerts (M), 4. Groundwater, reservoirs and block water stress (M), 5. eNAM prices beside Agmarknet, and FPO directory (M), 6. Soil Health Card photo to values (S-M), Data Integrations Roadmap, Done (Nov 2026) (+4 more)

### Community 51 - "test_disease_detector.py"
Cohesion: 0.11
Nodes (17): get_disease_detector(), _create_noise_image(), _create_sample_leaf_image(), _detector_with_stub(), _RecordingModel, _StubModel, test_api_disease_check_endpoint(), test_api_disease_check_invalid_file() (+9 more)

### Community 53 - "LOCAL_DEV_GUIDE"
Cohesion: 0.22
Nodes (6): LOCAL_DEV_GUIDE, Advisory Rate Limit (20/min, HTTP 429), Farmer Onboarding API (/api/farmer/onboard), 5-Tab Pill Navigation Shell, Farmer Irrigation Log, MandiLens Agmarknet Snapshot (88,852 records)

### Community 54 - "disease_detector.py"
Cohesion: 0.16
Nodes (11): _ask_vision(), crop_of(), _gemini_vision_diagnosis(), metadata_key(), same_problem(), _sniff_mime(), _words(), DiseaseCheckResponse (+3 more)

### Community 56 - "BM25 Lexical Retrieval"
Cohesion: 0.19
Nodes (4): _cosine_similarity(), BM25Index, reciprocal_rank_fusion(), tokenize()

### Community 57 - "test_advisor_history.py"
Cohesion: 0.31
Nodes (7): _history_block(), AdvisoryAskRequest, ChatTurn, test_history_block_empty(), test_history_block_keeps_last_turns_and_trims(), test_long_question_is_searched_as_is(), test_short_follow_up_uses_previous_question_for_retrieval()

### Community 58 - "TypeScript Config"
Cohesion: 0.11
Nodes (18): compilerOptions, allowImportingTsExtensions, allowJs, experimentalDecorators, isolatedModules, jsx, lib, module (+10 more)

### Community 59 - "documents"
Cohesion: 0.22
Nodes (8): documents, crop, doc_type, license_note, passages, source_url, title, version_tag

### Community 60 - "Agronomy Reference Repo"
Cohesion: 0.14
Nodes (3): get_crop_stages(), list_crops(), AgronomyReferenceRepository

### Community 61 - "Implementation Plan v2 — Mandi Price + Weather Data Layer"
Cohesion: 0.13
Nodes (16): check_storage_budget(), Implementation Plan v2 — Mandi Price + Weather Data Layer, Definition of Done (Whole Project), data.gov.in Demo-Key Detector, Antigravity Kickoff Prompt, Manual Steps for Jinay, On-Demand Weather Path with Daily New-Grid Cap, Phase 1 — Foundation + Live Mandi Ingest (+8 more)

### Community 62 - "body"
Cohesion: 0.11
Nodes (18): crop, language, lat, lon, query, soil_type, body, headers (+10 more)

### Community 63 - "WeatherRepository"
Cohesion: 0.30
Nodes (5): chunk_list(), WeatherRepository, run_power_validate(), run_reconcile_recent(), run_refresh_normals()

### Community 64 - "mandi/repository.py"
Cohesion: 0.10
Nodes (13): _cached_client(), get_supabase_client(), _load_yaml(), check(), main(), load_advisory_reference_data(), _embed(), load_documents() (+5 more)

### Community 65 - "Weather Strip UI"
Cohesion: 0.14
Nodes (19): MarketCalculators(), MarketCalculatorsProps, PROVIDER_NAMES, providerName(), WeatherStrip(), WeatherStripProps, WMO_KEY, fetchCropMargin() (+11 more)

### Community 66 - "re"
Cohesion: 0.16
Nodes (10): RagChunk, RagDocument, RagDocumentCreate, RetrievalRequest, store_passages(), _clean(), kcc_passages(), main() (+2 more)

### Community 67 - "Mandi Ingest Workflow"
Cohesion: 0.08
Nodes (24): concurrency, cancel-in-progress, group, DATA_GOV_IN_KEY, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_URL, jobs, run (+16 more)

### Community 68 - "deps.py"
Cohesion: 0.15
Nodes (7): assert_farm_owner(), get_farmer_repo(), get_weather_repo(), get_weather_service(), check_crop_disease(), NoFarms, test_diagnostic_uses_injected_farmer_repo()

### Community 69 - "screenshots.yml"
Cohesion: 0.15
Nodes (12): jobs, shots, name, on, workflow_dispatch, permissions, contents, runs-on (+4 more)

### Community 70 - "test_api_market.py"
Cohesion: 0.13
Nodes (13): FakeSupabase, _clear_overrides(), _daily_view(), _install(), _row(), test_latest_prices_endpoint(), test_latest_prices_include_flagged(), test_list_markets_endpoint() (+5 more)

### Community 71 - "server.ts"
Cohesion: 0.13
Nodes (13): appPromise, bcryptjs@^3.0.3, dotenv@^17.2.3, express@^4.21.2, express-rate-limit@^8.3.1, bcryptjs, dotenv, express (+5 more)

### Community 72 - "embeddings.py"
Cohesion: 0.19
Nodes (7): embed_text(), l2_normalize(), _deterministic_mock_embedding(), get_gemini_embedding(), _load_disk_cache(), _save_disk_cache(), RAG Knowledge Pipeline (ICAR PoP, vector(768))

### Community 74 - "MandiExplore.tsx"
Cohesion: 0.21
Nodes (12): ALL_CROPS, ALL_STATES, DEEP_CROPS, favKey(), MandiExplore(), MandiExploreProps, MarketCard(), PASTEL_TINTS (+4 more)

### Community 75 - "Architecture — Personalized Crop Advisory Layer"
Cohesion: 0.23
Nodes (8): Architecture — Personalized Crop Advisory Layer, Advisory confidence (grounded/partial/insufficient), Dosage/chemical-name similarity threshold, Golden question set (20-30 per crop), Visible 'grounded in' sources/computed trail, Safety, grounding & hallucination controls, Post-generation number-grounding check, Advisory Phase 4 — Advisory generation

### Community 76 - "prune.yml"
Cohesion: 0.08
Nodes (23): concurrency, cancel-in-progress, group, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_URL, jobs, prune, name (+15 more)

### Community 78 - "WeatherService"
Cohesion: 0.22
Nodes (13): get_current_weather(), get_weather_forecast(), get_weather_history(), get_weather_summary(), WeatherService, AgroMetricsDetail, CurrentWeatherDetail, FusedDayDetail (+5 more)

### Community 80 - ".__init__"
Cohesion: 0.29
Nodes (3): evaluate_signal_condition(), load_signals_config(), test_evaluate_signal_condition()

### Community 81 - "insight.py"
Cohesion: 0.44
Nodes (5): _confidence(), _fmt_pct(), format_context_for_prompt(), generate_fallback_market_insight(), generate_market_insight()

### Community 82 - "ask.py"
Cohesion: 0.13
Nodes (9): ask_crop_advisory(), _build_context(), record_query_feedback(), _retrieval_query(), retrieve_knowledge_chunks(), assert_owner(), UnsupportedCropError, AdvisoryFeedbackRequest (+1 more)

### Community 83 - "test_api_weather.py"
Cohesion: 0.14
Nodes (6): get_weather_service(), test_provider_outage_resilience_never_500(), test_weather_endpoints_registered(), test_weather_explore_cap_exceeded_serves_nearest_tracked_grid_degraded(), test_weather_search_outage_is_an_error_not_empty(), test_weather_summary_contract_mocked()

### Community 84 - "Market Signal Rules"
Cohesion: 0.22
Nodes (8): rules, condition, evidence_fields, id, name, priority, strength, template

### Community 85 - "PriceTrendChart.tsx"
Cohesion: 0.29
Nodes (10): recharts@^3.8.0, recharts, day(), inr(), PriceTrendChart(), PriceTrendChartProps, RANGES, THIN_DATA_MIN_REPORTS (+2 more)

### Community 86 - "WeatherDay"
Cohesion: 0.21
Nodes (7): WeatherCurrent, WeatherDay, OpenWeatherClient, weather_day_from_row(), run_ingest_weather(), test_openweather_3hour_to_daily_aggregation(), WeatherProvider protocol

### Community 87 - "dependencies"
Cohesion: 0.10
Nodes (20): dependencies, clsx@^2.1.1, i18next-browser-languagedetector@^8.2.1, lucide-react@^0.546.0, react@^19.0.0, react-dom@^19.0.0, react-i18next@^16.6.2, react-markdown@^10.1.0 (+12 more)

### Community 88 - "services"
Cohesion: 0.12
Nodes (15): key, sync, value, services, autoDeploy, branch, buildCommand, envVars (+7 more)

### Community 89 - "train_disease_model.py"
Cohesion: 0.20
Nodes (9): bulletin_date(), bulletin_passages(), download(), farm_districts(), ingest_district(), main(), test_bulletin_date_and_passages(), _class_view() (+1 more)

### Community 90 - "Backend Python Requirements"
Cohesion: 0.25
Nodes (8): Backend Python Requirements, agmarknet 0.2.2 Dependency, FastAPI Dependency, PyJWT Dependency, Supabase Client Dependency, Supabase JWT Farmer Ownership Check, FastAPI Backend (Port 8000), Supabase PostgreSQL + pgvector

### Community 91 - "llm.py"
Cohesion: 0.16
Nodes (10): _discover_groq_models(), _extract_text(), _gemini_generate(), GeminiProvider, _groq_generate(), _groq_try(), GroqProvider, Provider (+2 more)

### Community 92 - "review_advisory_feedback.py"
Cohesion: 0.23
Nodes (6): get_query_repo(), format_table_row(), main(), review_feedback(), test_advisory_feedback_api_endpoint(), test_feedback_review_job_execution()

### Community 93 - "crop_suitability.py"
Cohesion: 0.23
Nodes (9): assess(), load_normals(), _season_climate(), _soil_matches(), _normals(), _row(), test_irrigation_and_rain_drive_water_verdict(), test_no_normals_never_claims_suitable() (+1 more)

### Community 94 - "steps"
Cohesion: 0.12
Nodes (15): GEMINI_API_KEY, jobs, translate, name, on, workflow_dispatch, permissions, contents (+7 more)

### Community 95 - "i18n Locales"
Cohesion: 0.11
Nodes (6): i18next@^25.10.5, i18next, ErrorBoundary, Props, State, loaders

### Community 96 - "is_stale_data"
Cohesion: 0.21
Nodes (7): now_ist(), _change_vs(), generate_date_spine(), is_stale_data(), test_generate_date_spine_continuous(), test_is_stale_data_fresh_vs_stale(), test_is_stale_data_none()

### Community 97 - "Mandi pipeline (canonicalize, validate, reconcile, aggregate)"
Cohesion: 0.29
Nodes (7): Name canonicalization via alias maps, Mandi pipeline (canonicalize, validate, reconcile, aggregate), mandi_prices table, Reconcile by source_priority, Quality flags (nonpositive, order_violation, missing_price, outlier), upsert_mandi_prices RPC (priority-aware upsert), v_mandi_daily view (median modal across varieties)

### Community 98 - "documents"
Cohesion: 0.22
Nodes (8): documents, crop, doc_type, license_note, passages, source_url, title, version_tag

### Community 99 - "Mandi Tier B watch list and graduation (LRU cap 300)"
Cohesion: 0.38
Nodes (7): data.gov.in Agmarknet daily feed (priority 100), data.gov.in pagination trap and demo-key detector, Mandi Tier B watch list and graduation (LRU cap 300), mandi_watch table (Tier B watch list), Storage budget and retention (prune), Supabase Free tier constraint (500 MB, 7-day idle pause), Tier B — Explore coverage (any crop/market, live pass-through)

### Community 101 - "voice.py"
Cohesion: 0.20
Nodes (3): transcribe_voice_question(), SpeechUnavailable, transcribe()

### Community 102 - "3. High-Priority Working Combinations with 2 Reports (115 Mandis)"
Cohesion: 0.13
Nodes (14): 1. Executive Summary & Why You See 0–1 Reports, 2. Top Working Selections for Live Demo (3 Report Dates), 3. High-Priority Working Combinations with 2 Reports (115 Mandis), 4. Root Cause: Why Are There No >= 10 Report Combinations Yet?, 5. How to Obtain 10–30+ Reports for Demos & Mentors, Crop: Maize (2 Mandis with 2 Reports), Crop: Mustard (1 Mandis with 2 Reports), Crop: Onion (8 Mandis with 2 Reports) (+6 more)

### Community 103 - "generate_text"
Cohesion: 0.16
Nodes (5): generate_text(), groq_available_models(), main(), test_groq_first_then_gemini(), test_named_provider_only()

### Community 105 - "All mandi sources share the Agmarknet origin"
Cohesion: 0.50
Nodes (4): agmarknet PyPI package 0.2.2 (priority 80), CEDA Agri-Market Data, Ashoka University (priority 50), Kaggle Daily Wholesale Commodity Prices seed (priority 10), Tier A — Advisory coverage (6 crops, pre-ingested, fused weather)

### Community 106 - "MarketSearchResponse"
Cohesion: 0.39
Nodes (4): search_market(), MarketSearchResponse, MarketSearchResult, TestSearchSchemas

### Community 107 - "auth.py"
Cohesion: 0.27
Nodes (3): _decode_supabase_jwt(), optional_caller(), require_self_or_dev()

### Community 108 - "Vercel Config"
Cohesion: 0.25
Nodes (7): maxDuration, buildCommand, functions, api/[...path].ts, outputDirectory, rewrites, version

### Community 109 - "compute_agro_metrics"
Cohesion: 0.26
Nodes (6): FusedDay, compute_agro_metrics(), compute_normal_rain_30d(), test_agro_metrics_dry_spell(), test_agro_metrics_rain_vs_normal(), test_case_f_metrics_inherit_lowest_confidence()

### Community 110 - "vite"
Cohesion: 0.20
Nodes (7): @tailwindcss/vite@^4.1.14, vite@^6.2.0, @vitejs/plugin-react@^5.0.4, vite@^6.2.0, @tailwindcss/vite, vite, @vitejs/plugin-react

### Community 111 - "Deploying"
Cohesion: 0.25
Nodes (7): 1. Supabase (once), 2. Backend on Render, 3. Frontend on Vercel, 4. GitHub Actions secrets (data jobs), 5. Smoke test, 6. Keep it awake and watched (before a demo), Deploying

### Community 112 - "This is to certify that following students:"
Cohesion: 0.25
Nodes (7): 2.3 Comparative Analysis Table, 3.5 Roles and Responsibilities, 5.1 Sustainability Analysis, 5.2 Testing Methodology and Verification, 6.1 Conclusion, 6.2 Future Scope, This is to certify that following students:

### Community 113 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, check:i18n, clean, dev, dev:backend, lint, preview (+1 more)

### Community 121 - "check-locales.mjs"
Cohesion: 0.33
Nodes (4): dir, en, flat(), load()

### Community 127 - "Open-Meteo (PRIMARY weather source)"
Cohesion: 0.40
Nodes (5): ERA5-Land reanalysis, locations table, Market-level weather (locations.kind=mandi), Open-Meteo (PRIMARY weather source), Weather Tier B on-demand path (Open-Meteo only, capped medium)

### Community 128 - "MandiRecord"
Cohesion: 0.13
Nodes (20): parse_date_ist(), load_tracked_scope(), dedupe_by_key(), _live_lookup(), flag_quality(), MandiRecord, main(), load_ceda_csv() (+12 more)

### Community 129 - "numpy"
Cohesion: 0.21
Nodes (9): apply_temperature(), expected_calibration_error(), fit_temperature(), negative_log_likelihood(), test_temperature_fit_reduces_overconfidence(), _predict(), _report(), _select_classes() (+1 more)

### Community 131 - "json"
Cohesion: 0.33
Nodes (6): flat(), gemini(), main(), ordered_like(), put(), translate()

### Community 132 - "Mandi Price History Coverage Report"
Cohesion: 0.83
Nodes (4): Mandi Price History Coverage Report, 50% Coverage Threshold, Markets with <50% Coverage List, All Tracked Crop-Market Pairs at 0% Coverage

### Community 133 - "KhetMitra: 3-minute demo"
Cohesion: 0.33
Nodes (5): Before you start, If something fails on stage, KhetMitra: 3-minute demo, Taking fresh backup screenshots, The script

### Community 134 - "test_groq_provider.py"
Cohesion: 0.12
Nodes (7): _about_crop(), _Resp, test_fallback_does_not_quote_rice_passage_for_cotton(), test_groq_discovers_live_model_when_configured_ones_are_retired(), post(), test_groq_rotates_keys_and_models(), post()

### Community 135 - "datetime"
Cohesion: 0.17
Nodes (8): JSONFormatter, setup_logger(), AgroMetrics, main(), Phase 3 — Weather, Weather Fusion with Confidence Scoring, Existing to Target Mapping Table, Weather Fusion Layer (Open-Meteo + NASA POWER + OpenWeather)

### Community 137 - "KhetMitra evaluation results"
Cohesion: 0.40
Nodes (4): 1. Advisory answers: KCC-style gold set, 2. Mandi prices: does last week's trend predict next week?, 3. Live smoke test, KhetMitra evaluation results

### Community 143 - "Growth-stage engine (Growing Degree Days)"
Cohesion: 0.27
Nodes (8): WeatherService.get_summary(), crop_kc_reference table, FAO-56 crop coefficients (Table 12), IMD Gramin Krishi Mausam Sewa (GKMS), Growth-stage engine (Growing Degree Days), Cross-link to market trend near harvest, Worked example: Should I water my tomatoes today? (Nashik), Water-requirement engine (ETc = Kc x ET0)

### Community 144 - "documents"
Cohesion: 0.22
Nodes (8): documents, crop, doc_type, license_note, passages, source_url, title, version_tag

### Community 145 - "test_data_sources.py"
Cohesion: 0.15
Nodes (9): agromet_bulletin(), crop_suitability(), soil_estimate_endpoint(), parse(), soil_estimate(), usda_texture(), test_agromet_endpoint_strips_header_and_404s(), test_soilgrids_parse_converts_units_and_flags_no_data() (+1 more)

### Community 148 - "AdvisoryContext object"
Cohesion: 0.20
Nodes (10): Grounded advisory system prompt, AdvisoryContext object, Advisory API contract (/api/advisory/ask, disease-check, feedback, schemes), Climate/temperature suitability engine, crop_climate_suitability table, crop_soil_suitability table, Gemini 2.5 Flash, Soil Health Card aggregate data (+2 more)

### Community 150 - "AGENTS.md Workspace Rules"
Cohesion: 0.29
Nodes (3): AGENTS.md Workspace Rules, CLAUDE.md graphify Rules, Storage Estimator (Hold vs Sell)

### Community 152 - "Disease detection (MobileNetV2 on PlantVillage)"
Cohesion: 0.20
Nodes (9): Bhashini multilingual routing (both directions), Disease detection (MobileNetV2 on PlantVillage), PlantVillage dataset, Advisory Phase 0 — Reconnaissance, Advisory Phase 5 — Disease detection, Phase 0 Reconnaissance — Advisory Layer, Anonymous access with district-level defaults, Deviation: Bhashini access unavailable; Gemini translation abstraction (+1 more)

### Community 160 - "RAG knowledge pipeline (pgvector)"
Cohesion: 0.22
Nodes (10): crop_stage_norms table, gemini-embedding-001 (768-dim), ICAR Kharif Agro-Advisories, ICAR-KRISHI Research Data Repository, match_rag_chunks RPC, rag_chunks table, rag_documents table, RAG knowledge pipeline (pgvector) (+2 more)

### Community 161 - "farmer_profile table"
Cohesion: 0.22
Nodes (9): advisory_queries table, farm_crops table, farmer_profile table, farms table, Thumbs up/down feedback loop, Phone number + OTP login, Per-farmer rate limit on /api/advisory/ask, Advisory Phase 1 — Farmer profile & onboarding (+1 more)

### Community 162 - "Crop margin calculator (DES Cost of Cultivation)"
Cohesion: 0.22
Nodes (9): crop_cost_reference table, Crop margin calculator (DES Cost of Cultivation), crop_storage_reference table, DES Comprehensive Scheme for Cost of Cultivation, Frontend integration (PriceTrendChart, PriceContextHeader, WeatherStrip, DataFooter), iti-h competitor (margin/storage calculators), MandiLens competitor (mandilens.vercel.app), Market API (/api/market/latest, trend, search, margin, storage-estimate) (+1 more)

### Community 168 - "Implementation Plan — Personalized Crop Advisory Layer"
Cohesion: 0.50
Nodes (5): Government scheme section (doc_type=govt_scheme), Implementation Plan — Personalized Crop Advisory Layer, Manual PoP extraction of GDD/Kc/soil values, Advisory Phase 2 — Computation engines, Advisory Phase 6 — Government schemes

### Community 169 - "Agro metrics (rain_7d, rain_30d, dry_spell_days, anomalies)"
Cohesion: 0.40
Nodes (4): Agro metrics (rain_7d, rain_30d, dry_spell_days, anomalies), Weather API (/api/weather/current, forecast, history, summary), weather_daily_fused table (served), weather_normals_monthly table

### Community 170 - "index.html SPA Entry"
Cohesion: 0.50
Nodes (4): index.html SPA Entry, Indic Multilingual Font Stack (Noto Sans), React Root Mount (/src/main.tsx), Bhashini Indic Translation

## Knowledge Gaps
- **45 isolated node(s):** `CLAUDE.md graphify Rules`, `Get In Touch Pill`, `Layout tokens (1200px max-width)`, `Partner Logo Card`, `RecklessLight serif` (+40 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1088 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **47 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Phase 3 — Weather` connect `datetime` to `Weather Strip UI`, `today_ist`, `FarmerRepository`, `fusion.yaml`, `WeatherService`, `Implementation Plan v2 — Mandi Price + Weather Data Layer`?**
  _High betweenness centrality (0.092) - this node is a cross-community bridge._
- **Are the 28 inferred relationships involving `FarmerRepository` (e.g. with `add_farm_crop()` and `create_farm()`) actually correct?**
  _`FarmerRepository` has 28 INFERRED edges - model-reasoned connections that need verification._
- **What connects `CLAUDE.md graphify Rules`, `Get In Touch Pill`, `Layout tokens (1200px max-width)` to the rest of the system?**
  _45 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `schemes.py` be split into smaller, more focused modules?**
  _Cohesion score 0.0708245243128964 - nodes in this community are weakly interconnected._
- **Why does `Existing to Target Mapping Table` connect `datetime` to `MandiRecord`, `Mandi Live Data Sources`, `series.py`, `WeatherService`, `MarketDataView.tsx`, `Phase 0 Reconnaissance Report — Mandi Price + Weather Data Layer`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **Should `steps` be split into smaller, more focused modules?**
  _Cohesion score 0.06666666666666667 - nodes in this community are weakly interconnected._
- **Why does `today_ist()` connect `today_ist` to `MandiRecord`, `json`, `FarmerRepository`, `datetime`, `fuse_range`, `logging`, `series.py`, `assemble_advisory_context`, `test_data_sources.py`, `context/service.py`, `test_accuracy_upgrades.py`, `Implementation Plan v2 — Mandi Price + Weather Data Layer`, `WeatherRepository`, `test_api_market.py`, `WeatherService`, `WeatherDay`, `train_disease_model.py`, `is_stale_data`, `compute_agro_metrics`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._