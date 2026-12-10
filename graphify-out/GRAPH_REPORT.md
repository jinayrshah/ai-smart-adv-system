# Graph Report - ai-smart-adv-system  (2026-12-10)

## Corpus Check
- 258 files · ~206,227 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: .css 3, (none) 2, .csv 2)

## Summary
- 2701 nodes · 6423 edges · 142 communities (116 shown, 26 thin omitted)
- Extraction: 92% EXTRACTED · 8% INFERRED · 0% AMBIGUOUS · INFERRED: 485 edges (avg confidence: 0.89)
- Token cost: 592,035 input · 0 output

## Graph Freshness
- Built from commit: `47744bab`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- OpenMeteoClient
- schemes.py
- steps
- Mandi+Weather Architecture Doc
- Farmer Profiles & Onboarding API
- package.json
- Mandi Live Data Sources
- datetime
- Growth Stage & Irrigation Engines
- Branch notes: feature/accuracy-and-bugfix-sweep (PDF)
- App.tsx
- fusion.py
- test_advisory_engines.py
- dependencies
- crop_suitability.py
- test_phase7_hardening.py
- generator.py
- compute_agro_metrics
- Farm Diagnostic & Schemes UI
- mandi/repository.py
- Arva Design System
- snap_to_grid
- test_rag_pipeline.py
- Weather Ingest Workflow
- Auth Portal & Onboarding UI
- Ops Health Service
- steps
- context/service.py
- routes/market.py
- CI Pipeline
- Mandi Name Canonicalizer
- Data-Layer Plan & Coverage
- main.py
- Frontend Architecture v1
- fusion.py
- LocationsRepository
- prune.py
- server.ts
- price_backtest.py
- TodayView.tsx
- Fix Logs & Revisions
- test_data_sources.py
- Project Overview & Sources
- get_settings
- tolerances
- MarketDataView.tsx
- Advisory Architecture Engines
- Tracked Scope & Recon
- Gemini Client & Embeddings
- rate_limit.py
- Data Integrations Roadmap
- _create_sample_leaf_image
- routes/advisory.py
- MARKET_COVERAGE Guide
- Frontend Plan v1 Phases
- review_advisory_feedback.py
- BM25 Lexical Retrieval
- ReferenceRepository
- TypeScript Config
- ingest_imd_agromet.py
- Agronomy Reference Repo
- Implementation Plan v2 — Mandi Price + Weather Data Layer
- body
- WeatherRepository
- test_phase2b.py
- Weather Strip UI
- ingest_kcc.py
- Mandi Ingest Workflow
- test_api_market.py
- Typography & Tailwind Tokens
- _Query
- LOCAL_DEV_GUIDE
- test_disease_detector.py
- RagRepository
- MandiExplore.tsx
- Grounding & Hallucination Safety
- prune.yml
- DiseaseDetector
- WeatherService
- Supabase JWT Auth
- Advisory Tables & Feedback
- insight.py
- agmarknet_pkg.py
- .get_daily_trend
- Market Signal Rules
- Advisory Recon & Disease Plan
- RAG & Schemes Design
- Price Trend Chart
- services
- train_disease_model.py
- Backend Python Requirements
- gemini.py
- numpy
- test_advisor_history.py
- NPM Scripts
- i18n Locales
- ingest_document.py
- Phase 0 Reconnaissance Report — Mandi Price + Weather Data Layer
- .parse_daily
- Gemini Key Pool (Py)
- Font licensing decision
- SlidingWindowRateLimiter
- PROJECT_DETAILS Master Specification
- Weather Search Tests
- TestSearchEndpoint
- MarketContextCard.tsx
- vite
- SPA Entry & Fonts
- Vercel Config
- flag_quality
- Mandi pipeline (canonicalize, validate, reconcile, aggregate)
- Deploying
- This is to certify that following students:
- data.gov.in Agmarknet daily feed (priority 100)
- check-locales.mjs
- on
- Branch notes — feature/accuracy-and-bugfix-sweep
- MandiRepository
- logging
- Settings
- Phase 2 — Backfill + Trend API + Chart Wiring
- primary_order
- KhetMitra: 3-minute demo
- test_groq_provider.py
- validators
- Scheduled jobs (ingest_mandi_daily, ingest_weather, reconcile_recent, power_validate, prune)
- KhetMitra evaluation results
- get_supabase_client
- bcryptjs

## God Nodes (most connected - your core abstractions)
1. `Architecture — Mandi Price + Weather Data Layer` - 81 edges
2. `today_ist()` - 67 edges
3. `FarmerRepository` - 55 edges
4. `MandiRepository` - 52 edges
5. `get_settings()` - 50 edges
6. `MandiRecord` - 49 edges
7. `WeatherService` - 44 edges
8. `WeatherDay` - 40 edges
9. `Arva Style Reference (DESIGN.md)` - 37 edges
10. `get_supabase_client()` - 36 edges

## Surprising Connections (you probably didn't know these)
- `Phase 1: Security fixes (about 2 days, highest value)` --references--> `require_self_or_dev()`  [INFERRED]
  docs/plan/IMPROVEMENT_PLAN.md → backend/app/core/auth.py
- `Where things stand (checked 2026-11-16)` --references--> `FarmerRepository`  [INFERRED]
  docs/plan/IMPROVEMENT_PLAN.md → backend/app/data/farmer/repository.py
- `Phase 0: Get CI green and remove risky leftovers (about 1 day)` --references--> `FarmerRepository`  [INFERRED]
  docs/plan/IMPROVEMENT_PLAN.md → backend/app/data/farmer/repository.py
- `Name canonicalization via alias maps` --references--> `Canonicalizer`  [INFERRED]
  docs/data-layer/Architecture_MarketData_Weather.md → backend/app/data/mandi/canonical.py
- `Branch notes — feature/accuracy-and-bugfix-sweep` --references--> `generate_market_insight()`  [INFERRED]
  docs/branch-notes/accuracy-and-bugfix-sweep.md → backend/app/data/mandi/insight.py

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Precision Agronomy Calculation Engines** — readme_growth_stage_engine, readme_water_requirement_engine, readme_soil_suitability_engine, readme_climate_tolerance_engine, readme_farmer_context_assembly [EXTRACTED 1.00]
- **Compute→Retrieve→Generate grounded advisory flow** — docs_advisory_architecture_advisory_growth_stage_engine_gdd, docs_advisory_architecture_advisory_water_requirement_engine, docs_advisory_architecture_advisory_soil_suitability_engine, docs_advisory_architecture_advisory_climate_suitability_engine, docs_advisory_architecture_advisory_rag_pipeline, docs_advisory_architecture_advisory_advisorycontext, docs_advisory_architecture_advisory_advisory_prompt, docs_advisory_architecture_advisory_hallucination_controls [EXTRACTED 1.00]
- **MandiLens patterns adopted (Architecture_Frontend.md)** — architecture_frontend_dataset_health_stats, architecture_frontend_commodity_market_pulse_grid, architecture_frontend_task_first_navigation, architecture_frontend_inline_glossary, architecture_frontend_trust_is_part_of_interface, architecture_frontend_mandilens_compare_tool [EXTRACTED 1.00]
- **Arva named UI components** — design_pill_cta_button, design_pill_outline_button, design_pill_nav_element, design_get_in_touch_pill, design_full_bleed_hero, design_lime_marquee_strip, design_pastel_quilt_card, design_forest_section_banner, design_input_field, design_header_logo_lockup, design_section_divider_header, design_partner_logo_card, design_footer_forest [EXTRACTED 1.00]
- **Mandi source priority chain (datagov 100 > agmarknet 80 > CEDA 50 > Kaggle 10)** — docs_data_layer_architecture_marketdata_weather_datagov_live_feed, docs_data_layer_architecture_marketdata_weather_agmarknet_pkg, docs_data_layer_architecture_marketdata_weather_ceda, docs_data_layer_architecture_marketdata_weather_kaggle_seed, docs_data_layer_architecture_marketdata_weather_priority_reconciliation [EXTRACTED 1.00]
- **Legacy-to-Target Migration Mapping** — docs_data_layer_recon_legacy_datagov_fetcher, docs_data_layer_recon_legacy_history_json, docs_data_layer_recon_legacy_openweather_service, docs_data_layer_recon_recharts_chart_library, docs_data_layer_recon_existing_target_mapping [EXTRACTED 1.00]
- **Approved frontend cleanup removals R1–R5** — docs_fixesbyclaude_cleanup_frontend_baseline_r1_legacy_weather_widget, docs_fixesbyclaude_cleanup_frontend_baseline_r2_crop_suitability_card, docs_fixesbyclaude_cleanup_frontend_baseline_r3_dead_code_sweep, docs_fixesbyclaude_cleanup_frontend_baseline_r4_history_soil_tab, docs_fixesbyclaude_cleanup_frontend_baseline_r5_fake_placeholder_data [EXTRACTED 1.00]
- **Explore Tier (any crop/market/location in India)** — implementationplan_marketdata_weather_phase_2b_mandi_explore, implementationplan_marketdata_weather_phase_3b_weather_explore, implementationplan_marketdata_weather_mandi_watch_lru, implementationplan_marketdata_weather_ondemand_weather_path [EXTRACTED 1.00]
- **Accuracy fixes replacing fabricated defaults with grounded data** — docs_fixesbyclaude_accuracy_and_bugfix_sweep_fao56_root_zone_water_balance, docs_fixesbyclaude_accuracy_and_bugfix_sweep_growth_stage_gdd_accuracy, docs_fixesbyclaude_accuracy_and_bugfix_sweep_advice_context_assumptions, docs_fixesbyclaude_accuracy_and_bugfix_sweep_grounded_market_insight, docs_fixesbyclaude_accuracy_and_bugfix_sweep_disease_detection_unavailable_rejected [INFERRED 0.85]
- **PoP-sourced crop reference tables** — docs_advisory_architecture_advisory_crop_stage_norms, docs_advisory_architecture_advisory_crop_kc_reference, docs_advisory_architecture_advisory_crop_soil_suitability, docs_advisory_architecture_advisory_crop_climate_suitability, docs_advisory_implementationplan_advisory_manual_pop_extraction [INFERRED 0.85]
- **Data Integrity & Provenance Guards** — implementationplan_marketdata_weather_no_synthetic_data, implementationplan_marketdata_weather_source_priority_rule, implementationplan_marketdata_weather_mandi_unique_key, implementationplan_marketdata_weather_phase_4b_calculators [INFERRED 0.85]
- **Multi-Source Weather Fusion** — readme_weather_fusion_layer, project_details_open_meteo, project_details_nasa_power, project_details_fao56_penman_monteith [INFERRED 0.85]
- **Zero-Fabrication Data Provenance Policy** — agents_data_integrity_provenance_rule, market_coverage_snapshot_root_cause, market_coverage_demo_seed_proposal, project_details_grounded_market_insight, agents_non_storable_crop_refusal_rule [INFERRED 0.85]

## Communities (142 total, 26 thin omitted)

### Community 0 - "OpenMeteoClient"
Cohesion: 0.11
Nodes (8): today_ist(), WeatherCurrent, OpenMeteoClient, OpenWeatherClient, test_open_meteo_parse_forecast_and_recent(), test_open_meteo_parse_spread(), test_openweather_3hour_to_daily_aggregation(), Existing to Target Mapping Table

### Community 1 - "schemes.py"
Cohesion: 0.10
Nodes (15): answer_scheme_query(), get_all_schemes(), get_scheme_by_code(), AdvisorySource, GovernmentScheme, SchemeAskResponse, test_golden_questions_national_schemes(), test_api_schemes_ask_endpoint() (+7 more)

### Community 2 - "steps"
Cohesion: 0.07
Nodes (29): concurrency, cancel-in-progress, group, description, required, GEMINI_API_KEY, IMD_AGROMET_PDF_URL, SUPABASE_SERVICE_ROLE_KEY (+21 more)

### Community 3 - "Mandi+Weather Architecture Doc"
Cohesion: 0.07
Nodes (45): Agro metrics (rain_7d, rain_30d, dry_spell_days, anomalies), Architecture_Advisory.md, Architecture_Frontend.md, Attribution and licensing (Agmarknet, CEDA, Open-Meteo, NASA POWER CC BY 4.0), /api/context/market-weather descriptive signals, crop_cost_reference table, Crop margin calculator (DES Cost of Cultivation), crop_storage_reference table (+37 more)

### Community 4 - "Farmer Profiles & Onboarding API"
Cohesion: 0.10
Nodes (31): add_farm_crop(), _assert_owns_farmer(), create_farm(), create_farmer_profile(), get_farm(), get_farmer_profile(), get_farmer_repo(), list_farm_crops() (+23 more)

### Community 5 - "package.json"
Cohesion: 0.14
Nodes (19): devDependencies, autoprefixer@^10.4.21, tailwindcss@^4.1.14, @tailwindcss/typography@^0.5.20, tsx@^4.21.0, @types/express@^4.17.21, @types/node@^22.14.0, typescript@~5.8.2 (+11 more)

### Community 6 - "Mandi Live Data Sources"
Cohesion: 0.10
Nodes (12): fetch_with_retry(), ProviderError, ProviderHTTPError, ProviderQuotaError, ProviderSchemaError, ProviderTimeout, DatagovLiveSource, _get_field() (+4 more)

### Community 7 - "datetime"
Cohesion: 0.13
Nodes (9): JSONFormatter, setup_logger(), now_ist(), parse_date_ist(), main(), main(), main(), main() (+1 more)

### Community 8 - "Growth Stage & Irrigation Engines"
Cohesion: 0.08
Nodes (38): get_agronomy_repo(), current_growth_stage(), daily_gdd(), translate_from_english(), application_efficiency(), calculate_irrigation_need(), _cap(), _confidence_of() (+30 more)

### Community 9 - "Branch notes: feature/accuracy-and-bugfix-sweep (PDF)"
Cohesion: 0.15
Nodes (17): Branch notes: feature/accuracy-and-bugfix-sweep (PDF), Advice context: 422 for unsupported crops + computed.assumptions, Bhashini two-step ULCA translation flow, Disease detection unavailable/rejected statuses, Duplicate mandi alias-tolerant merge (APMC X vs X), FAO-56 Ch.8 daily root-zone water balance (irrigation), Open decision: farmer endpoints lack authentication, FastAPI rate limit per forwarded client IP (+9 more)

### Community 10 - "App.tsx"
Cohesion: 0.08
Nodes (46): react-i18next, AdvisorView, App(), AppContent(), FarmerOnboardingModal, FarmView, MandiExplore, MarketDataView (+38 more)

### Community 11 - "fusion.py"
Cohesion: 0.11
Nodes (16): WeatherDay, fuse_day(), get_rain_bucket(), phase_key(), select_best_row_for_source(), within_tolerance(), test_reconcile_recent_replaces_recent_with_archive_and_refuses(), test_case_a_all_agree_yields_high_confidence() (+8 more)

### Community 12 - "test_advisory_engines.py"
Cohesion: 0.07
Nodes (17): check_climate_suitability(), check_soil_suitability(), test_low_organic_carbon_flag(), test_api_advisory_endpoints(), test_climate_suitability_verdicts(), test_farm_diagnostic_endpoint(), test_growth_stage_calendar_fallback(), test_growth_stage_engine_gdd_calculation() (+9 more)

### Community 13 - "dependencies"
Cohesion: 0.10
Nodes (21): dependencies, clsx@^2.1.1, jsonwebtoken@^9.0.3, lucide-react@^0.546.0, react@^19.0.0, react-dom@^19.0.0, react-i18next@^16.6.2, react-markdown@^10.1.0 (+13 more)

### Community 14 - "crop_suitability.py"
Cohesion: 0.29
Nodes (8): assess(), _season_climate(), _soil_matches(), _normals(), _row(), test_irrigation_and_rain_drive_water_verdict(), test_no_normals_never_claims_suitable(), test_soil_mismatch_is_flagged()

### Community 15 - "test_phase7_hardening.py"
Cohesion: 0.14
Nodes (8): get_query_repo(), format_table_row(), main(), review_feedback(), test_advisory_feedback_api_endpoint(), test_api_advisory_ask_rate_limit_exceeded(), test_feedback_review_job_execution(), test_recompute_growth_stages_job_execution()

### Community 16 - "generator.py"
Cohesion: 0.05
Nodes (30): describe_weather_code(), audit_number_grounding(), compute_advisory_confidence(), extract_context_numbers(), _walk(), extract_numbers_from_text(), AdvisoryContext, assemble_advisory_context() (+22 more)

### Community 17 - "compute_agro_metrics"
Cohesion: 0.17
Nodes (7): AgroMetrics, FusedDay, compute_agro_metrics(), compute_normal_rain_30d(), test_agro_metrics_dry_spell(), test_agro_metrics_rain_vs_normal(), test_case_f_metrics_inherit_lowest_confidence()

### Community 18 - "Farm Diagnostic & Schemes UI"
Cohesion: 0.07
Nodes (34): AdvisorView(), CONFIDENCE_KEY, CONFIDENCE_TONE, Diagnosis(), Msg, suggestions(), CATEGORY_LABELS, GovernmentSchemesCard() (+26 more)

### Community 19 - "mandi/repository.py"
Cohesion: 0.12
Nodes (18): clean_market_name(), market_key(), get_market_search(), get_watched_pairs(), generate(), data.gov.in Demo-Key Detector, mandi_watch LRU Eviction, Phase 1 — Foundation + Live Mandi Ingest (+10 more)

### Community 20 - "Arva Design System"
Cohesion: 0.13
Nodes (26): Design system applied (palette/shape mapping), Agent Prompt Guide, Arva Style Reference (DESIGN.md), Bone #f1efdf canvas, Border Radius tokens, Footer (Forest), Forest Ink #07503f, Forest Section Banner (+18 more)

### Community 21 - "snap_to_grid"
Cohesion: 0.12
Nodes (14): crop_suitability(), haversine_distance_km(), snap_to_grid(), soil_estimate(), GridPoint, main(), _parse_date(), recompute_all_active_stages() (+6 more)

### Community 22 - "test_rag_pipeline.py"
Cohesion: 0.15
Nodes (7): detect_crop_in_text(), test_api_retrieval_and_schemes_routes(), test_crop_detection(), test_crop_filtering_isolation(), test_embedding_shape_and_norm(), test_in_scope_retrieval_relevance(), test_out_of_scope_query_distinguishable()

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
Cohesion: 0.09
Nodes (28): get_context_service(), get_market_weather_context(), ContextService, evaluate_signal_condition(), load_signals_config(), ContextMarketWeatherResponse, PriceContextBlock, SignalDetail (+20 more)

### Community 28 - "routes/market.py"
Cohesion: 0.06
Nodes (40): get_calculator_service(), get_crop_margin(), get_latest_prices(), get_market_insight_route(), get_price_trend(), get_repo(), get_storage_estimate(), list_markets_for_state() (+32 more)

### Community 29 - "CI Pipeline"
Cohesion: 0.08
Nodes (28): name, runs-on, steps, timeout-minutes, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_URL, name, runs-on (+20 more)

### Community 30 - "Mandi Name Canonicalizer"
Cohesion: 0.16
Nodes (11): Canonicalizer, clean_string(), normalize_lookup_key(), MandiSource, CropScope, TrackedScope, get_mock_scope(), test_canonicalize_commodity_aliases() (+3 more)

### Community 31 - "Data-Layer Plan & Coverage"
Cohesion: 0.16
Nodes (11): RLS Deny-by-Default; Backend-Only Supabase Access, Implementation Plan v2 — Mandi Price + Weather Data Layer, Definition of Done (Whole Project), Antigravity Kickoff Prompt, Manual Steps for Jinay, On-Demand Weather Path with Daily New-Grid Cap, Phase 3B — Weather Explore Tier, Phase 4 — Context Layer (Price-Weather) (+3 more)

### Community 32 - "main.py"
Cohesion: 0.09
Nodes (5): health(), health_db(), ready(), request_id_middleware(), unhandled_error()

### Community 33 - "Frontend Architecture v1"
Cohesion: 0.14
Nodes (17): Comparison tool pre-filled from saved farm, Crop Margin Calculator, Live dataset-health stats (/api/health/data), Architecture — Frontend Design System & MandiLens-Class Market UI (Architecture_Frontend.md), Update to docs/README.md, Frontend goals G1-G3, Inline glossary for data literacy, iti-h agri-intelligence suite (+9 more)

### Community 34 - "fusion.py"
Cohesion: 0.23
Nodes (10): fuse_range(), load_fusion_config(), weather_day_from_row(), rain_buckets_mm, spread, tmax_c, Phase 3 — Weather, Weather Fusion with Confidence Scoring (+2 more)

### Community 35 - "LocationsRepository"
Cohesion: 0.16
Nodes (4): LocationsRepository, geocode_open_meteo(), run_build_locations(), run_verify_locations()

### Community 36 - "prune.py"
Cohesion: 0.11
Nodes (11): main(), load_advisory_reference_data(), main(), prune_explore_prices(), prune_forecast_rows(), prune_ingestion_runs(), prune_openweather_rows(), prune_stale_watch() (+3 more)

### Community 37 - "server.ts"
Cohesion: 0.13
Nodes (12): appPromise, dotenv@^17.2.3, express@^4.21.2, express-rate-limit@^8.3.1, Express Proxy + Vite Frontend (Port 3000), dotenv, express, express-rate-limit (+4 more)

### Community 38 - "price_backtest.py"
Cohesion: 0.20
Nodes (13): backtest_series(), load_from_supabase(), main(), mape(), _price_on_or_before(), report(), summarize(), check() (+5 more)

### Community 39 - "TodayView.tsx"
Cohesion: 0.17
Nodes (19): Props, HowWeKnow(), Skeleton(), ACTION_TONE, actionTitle(), Async, Empty(), inr() (+11 more)

### Community 40 - "Fix Logs & Revisions"
Cohesion: 0.10
Nodes (21): Mandi market-name cleanup migration (APMC X / X), Frontend Cleanup & Baseline (deletion-only pass), A4 CALENDAR FALLBACK — weather history not backfilled, Decisions D1–D4 (Marketplace, floating chat, crop card, fertilizer), Deletion evidence checklist, Known problems table (W1–G3), Protected features list (Advisor, Weather, Price Trends), R1 Remove legacy weather widget (+13 more)

### Community 41 - "test_data_sources.py"
Cohesion: 0.23
Nodes (8): get_rag_repo(), parse(), usda_texture(), _district_bulletin(), test_advisor_reads_latest_bulletin_for_the_farm_district(), test_agromet_endpoint_strips_header_and_404s(), test_soilgrids_parse_converts_units_and_flags_no_data(), test_usda_texture_corners()

### Community 42 - "Project Overview & Sources"
Cohesion: 0.14
Nodes (15): Agmarknet / data.gov.in, DES Cost of Cultivation & WDRA Benchmarks, Growing Degree Days Formula, README, Climate Thermal Tolerance Engine, Crop Margin Calculator (DES C2, A2+FL), Deep-6 Crops (Wheat, Rice, Cotton, Maize, Sugarcane, Potato), Farmer Context Assembly (+7 more)

### Community 43 - "get_settings"
Cohesion: 0.10
Nodes (17): get_settings(), _groq_generate(), _farm_for(), test_ask_rejects_other_farmer_id(), test_ask_rejects_other_farmers_farm(), test_diagnostic_rejects_other_farmer(), test_diagnostic_requires_sign_in_when_auth_on(), test_disease_check_rejects_large_upload() (+9 more)

### Community 44 - "tolerances"
Cohesion: 0.25
Nodes (8): abs_mm, bucket_mismatch_is_disagreement, rel, tolerances, precip, radiation_rel, rh_pct, temp_c

### Community 45 - "MarketDataView.tsx"
Cohesion: 0.07
Nodes (46): lucide-react, react, recharts, ErrorBoundary, Props, State, Fact, DataFooter() (+38 more)

### Community 46 - "Advisory Architecture Engines"
Cohesion: 0.12
Nodes (25): WeatherService.get_summary(), Architecture — Personalized Crop Advisory Layer, Grounded advisory system prompt, AdvisoryContext object, Advisory API contract (/api/advisory/ask, disease-check, feedback, schemes), Climate/temperature suitability engine, crop_climate_suitability table, crop_kc_reference table (+17 more)

### Community 47 - "Tracked Scope & Recon"
Cohesion: 0.09
Nodes (23): crops, aliases, display, key, Lasalgaon, market_aliases, Maharashtra, priority_markets (+15 more)

### Community 48 - "Gemini Client & Embeddings"
Cohesion: 0.21
Nodes (7): embed_text(), l2_normalize(), _deterministic_mock_embedding(), get_gemini_embedding(), _load_disk_cache(), _save_disk_cache(), seed_core_schemes_and_advisories()

### Community 49 - "rate_limit.py"
Cohesion: 0.09
Nodes (6): client_ip_from_request(), _has_proxy_secret(), RateLimitMiddleware, reset_rate_limits(), _fresh_rate_limits(), test_forwarded_for_trusted_only_with_proxy_secret()

### Community 50 - "Data Integrations Roadmap"
Cohesion: 0.15
Nodes (12): 1. WhatsApp advisor with voice (M), 2. IMD district weather warnings as push alerts (S-M), 3. Sentinel-2 field health (NDVI) alerts (M), 4. Groundwater, reservoirs and block water stress (M), 5. eNAM prices beside Agmarknet, and FPO directory (M), 6. Soil Health Card photo to values (S-M), Data Integrations Roadmap, Done (Nov 2026) (+4 more)

### Community 51 - "_create_sample_leaf_image"
Cohesion: 0.12
Nodes (11): _create_noise_image(), _create_sample_leaf_image(), _detector_with_stub(), _RecordingModel, _StubModel, test_api_disease_check_endpoint(), test_disease_treatment_rag_linking(), test_model_labels_follow_training_order_and_crop_hint() (+3 more)

### Community 52 - "routes/advisory.py"
Cohesion: 0.07
Nodes (22): agromet_bulletin(), ask_crop_advisory(), ask_government_scheme(), _assert_farm_owner(), check_climate(), check_crop_disease(), check_soil(), compute_growth_stage() (+14 more)

### Community 53 - "MARKET_COVERAGE Guide"
Cohesion: 0.20
Nodes (5): AGENTS.md Workspace Rules, CLAUDE.md graphify Rules, MARKET_COVERAGE Guide, Thin Data Threshold (<3 reports), Working Demo Selections (Gorakhpur, Sidhi, Khanna)

### Community 54 - "Frontend Plan v1 Phases"
Cohesion: 0.17
Nodes (18): Commodity market-pulse grid, next/og OG image generation, Pastel Quilt Card, Market comparison tool (2-4 markets), Crop margin calculator UI (/api/market/margin), Frontend definition of done, Implementation Plan — Frontend Design System & Market UI (Implementationplan_Frontend.md), Browse-by-state/Explore search (/api/market/search) (+10 more)

### Community 56 - "BM25 Lexical Retrieval"
Cohesion: 0.16
Nodes (4): _cosine_similarity(), BM25Index, reciprocal_rank_fusion(), tokenize()

### Community 57 - "ReferenceRepository"
Cohesion: 0.18
Nodes (3): _load_yaml(), ReferenceRepository, run_load_reference()

### Community 58 - "TypeScript Config"
Cohesion: 0.11
Nodes (18): compilerOptions, allowImportingTsExtensions, allowJs, experimentalDecorators, isolatedModules, jsx, lib, module (+10 more)

### Community 59 - "ingest_imd_agromet.py"
Cohesion: 0.27
Nodes (7): store_passages(), bulletin_date(), bulletin_passages(), farm_districts(), ingest_district(), main(), test_bulletin_date_and_passages()

### Community 61 - "Implementation Plan v2 — Mandi Price + Weather Data Layer"
Cohesion: 0.18
Nodes (10): Implementation Plan v2 — Mandi Price + Weather Data Layer, Definition of Done (Whole Project), Antigravity Kickoff Prompt, Manual Steps for Jinay, On-Demand Weather Path with Daily New-Grid Cap, Phase 3B — Weather Explore Tier, Phase 4 — Context Layer (Price-Weather), Phase 4B — Margin & Storage Calculators (+2 more)

### Community 62 - "body"
Cohesion: 0.11
Nodes (18): crop, language, lat, lon, query, soil_type, body, headers (+10 more)

### Community 63 - "WeatherRepository"
Cohesion: 0.25
Nodes (7): chunk_list(), WeatherRepository, load_normals(), run_ingest_weather(), run_power_validate(), run_reconcile_recent(), run_refresh_normals()

### Community 64 - "test_phase2b.py"
Cohesion: 0.09
Nodes (7): _enforce_lru_cap(), _is_tracked_scope(), _upsert_watch(), TestIsTrackedScope, TestLRUEviction, TestUpsertWatch, TestWatchedPairs

### Community 65 - "Weather Strip UI"
Cohesion: 0.14
Nodes (19): MarketCalculators(), MarketCalculatorsProps, PROVIDER_NAMES, providerName(), WeatherStrip(), WeatherStripProps, WMO_KEY, fetchCropMargin() (+11 more)

### Community 66 - "ingest_kcc.py"
Cohesion: 0.29
Nodes (7): RagDocument, RagDocumentCreate, _clean(), kcc_passages(), main(), _pick(), test_kcc_keeps_supported_crops_and_drops_junk()

### Community 67 - "Mandi Ingest Workflow"
Cohesion: 0.12
Nodes (16): DATA_GOV_IN_KEY, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_URL, jobs, run, runs-on, steps, timeout-minutes (+8 more)

### Community 68 - "test_api_market.py"
Cohesion: 0.19
Nodes (12): _clear_overrides(), _daily_view(), _install(), _row(), test_latest_prices_endpoint(), test_latest_prices_include_flagged(), test_list_markets_endpoint(), test_market_insight_endpoint() (+4 more)

### Community 69 - "Typography & Tailwind Tokens"
Cohesion: 0.25
Nodes (10): Recommended frontend stack, motion (React animation library), next/font self-hosting, Noto Sans Devanagari/Gujarati fallback, shadcn/ui primitives, Tailwind CSS v4, CSS Custom Properties (:root), Tailwind v4 @theme block (+2 more)

### Community 71 - "LOCAL_DEV_GUIDE"
Cohesion: 0.18
Nodes (9): LOCAL_DEV_GUIDE, Advisory Rate Limit (20/min, HTTP 429), Farmer Onboarding API (/api/farmer/onboard), 5-Tab Pill Navigation Shell, Farmer Irrigation Log, MandiLens Agmarknet Snapshot (88,852 records), FAO-56 Penman-Monteith ET0, Net Irrigation Requirement (7-day) (+1 more)

### Community 72 - "test_disease_detector.py"
Cohesion: 0.18
Nodes (8): crop_of(), get_disease_detector(), metadata_key(), _sniff_mime(), test_api_disease_check_invalid_file(), test_image_preprocessing(), test_plantvillage_folder_names_map_to_metadata(), MobileNetV2 Disease Detection & Treatment Linking

### Community 74 - "MandiExplore.tsx"
Cohesion: 0.21
Nodes (12): ALL_CROPS, ALL_STATES, DEEP_CROPS, favKey(), MandiExplore(), MandiExploreProps, MarketCard(), PASTEL_TINTS (+4 more)

### Community 75 - "Grounding & Hallucination Safety"
Cohesion: 0.22
Nodes (7): Advisory confidence (grounded/partial/insufficient), Dosage/chemical-name similarity threshold, Safety, grounding & hallucination controls, Post-generation number-grounding check, computed.assumptions listing defaults, R2 Remove Home Crop Suitability card, Grounded AI market insight

### Community 76 - "prune.yml"
Cohesion: 0.08
Nodes (23): concurrency, cancel-in-progress, group, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_URL, jobs, prune, name (+15 more)

### Community 77 - "DiseaseDetector"
Cohesion: 0.16
Nodes (5): DiseaseDetector, _gemini_vision_diagnosis(), DiseaseCheckResponse, DiseaseTreatmentExtract, test_no_model_gives_no_diagnosis()

### Community 78 - "WeatherService"
Cohesion: 0.10
Nodes (19): get_current_weather(), get_weather_forecast(), get_weather_history(), get_weather_service(), get_weather_summary(), search_locations(), WeatherService, AgroMetricsDetail (+11 more)

### Community 79 - "Supabase JWT Auth"
Cohesion: 0.24
Nodes (3): _decode_supabase_jwt(), optional_caller(), require_self_or_dev()

### Community 80 - "Advisory Tables & Feedback"
Cohesion: 0.13
Nodes (19): advisory_queries table, farm_crops table, farmer_profile table, farms table, Thumbs up/down feedback loop, Phone number + OTP login, Implementation Plan — Personalized Crop Advisory Layer, Per-farmer rate limit on /api/advisory/ask (+11 more)

### Community 81 - "insight.py"
Cohesion: 0.44
Nodes (5): _confidence(), _fmt_pct(), format_context_for_prompt(), generate_fallback_market_insight(), generate_market_insight()

### Community 82 - "agmarknet_pkg.py"
Cohesion: 0.21
Nodes (3): AgmarknetPkgSource, _parse_float(), split_date_range()

### Community 84 - "Market Signal Rules"
Cohesion: 0.22
Nodes (8): rules, condition, evidence_fields, id, name, priority, strength, template

### Community 85 - "Advisory Recon & Disease Plan"
Cohesion: 0.22
Nodes (8): Bhashini multilingual routing (both directions), Advisory Phase 0 — Reconnaissance, Phase 0 Reconnaissance — Advisory Layer, Anonymous access with district-level defaults, Deviation: Bhashini access unavailable; Gemini translation abstraction, Gemini vision fallback for crops outside PlantVillage, Bhashini two-step ULCA flow, Multilingual strategy: dynamic (Bhashini) vs static (i18n)

### Community 86 - "RAG & Schemes Design"
Cohesion: 0.18
Nodes (12): crop_stage_norms table, gemini-embedding-001 (768-dim), Government scheme section (doc_type=govt_scheme), ICAR Kharif Agro-Advisories, ICAR-KRISHI Research Data Repository, match_rag_chunks RPC, rag_chunks table, rag_documents table (+4 more)

### Community 87 - "Price Trend Chart"
Cohesion: 0.39
Nodes (8): day(), inr(), PriceTrendChart(), PriceTrendChartProps, RANGES, THIN_DATA_MIN_REPORTS, Tip(), TrendPoint

### Community 88 - "services"
Cohesion: 0.12
Nodes (15): key, sync, value, services, autoDeploy, branch, buildCommand, envVars (+7 more)

### Community 89 - "train_disease_model.py"
Cohesion: 0.26
Nodes (6): download(), _class_view(), _predict(), _select_classes(), _split_views(), train_disease_model()

### Community 90 - "Backend Python Requirements"
Cohesion: 0.25
Nodes (8): Backend Python Requirements, agmarknet 0.2.2 Dependency, FastAPI Dependency, PyJWT Dependency, Supabase Client Dependency, Supabase JWT Farmer Ownership Check, FastAPI Backend (Port 8000), Supabase PostgreSQL + pgvector

### Community 91 - "gemini.py"
Cohesion: 0.24
Nodes (7): _discover_groq_models(), _extract_text(), generate_text(), groq_available_models(), _groq_try(), _thinking_config(), main()

### Community 92 - "numpy"
Cohesion: 0.29
Nodes (6): apply_temperature(), expected_calibration_error(), fit_temperature(), negative_log_likelihood(), test_temperature_fit_reduces_overconfidence(), _report()

### Community 93 - "test_advisor_history.py"
Cohesion: 0.28
Nodes (8): _retrieval_query(), _history_block(), AdvisoryAskRequest, ChatTurn, test_history_block_empty(), test_history_block_keeps_last_turns_and_trims(), test_long_question_is_searched_as_is(), test_short_follow_up_uses_previous_question_for_retrieval()

### Community 94 - "NPM Scripts"
Cohesion: 0.22
Nodes (9): scripts, build, check:i18n, clean, dev, dev:backend, lint, preview (+1 more)

### Community 95 - "i18n Locales"
Cohesion: 0.15
Nodes (5): i18next@^25.10.5, i18next-browser-languagedetector@^8.2.1, i18next, i18next-browser-languagedetector, loaders

### Community 96 - "ingest_document.py"
Cohesion: 0.23
Nodes (5): chunk_text_semantically(), detect_doc_type(), extract_text_per_page(), ingest_document(), test_semantic_chunking()

### Community 97 - "Phase 0 Reconnaissance Report — Mandi Price + Weather Data Layer"
Cohesion: 0.20
Nodes (9): check_storage_budget(), Phase 0 Reconnaissance Report — Mandi Price + Weather Data Layer, Backend & Deployment Environment, Hardcoded Offset 0 Pagination Gap, Legacy data.gov.in Fetcher (server.ts /api/market), Legacy Market History JSON (data/market_price_history.json), Legacy OpenWeatherMap Usage, Recharts Chart Library (+1 more)

### Community 100 - "Font licensing decision"
Cohesion: 0.28
Nodes (7): Cormorant Garamond (Reckless substitute), Seven-day price outlook / typical-range, Inter font, Reckless display serif, Section Divider Header, Phase 0 — Recon + blocking decisions, docs/frontend/recon.md

### Community 102 - "PROJECT_DETAILS Master Specification"
Cohesion: 0.21
Nodes (10): PROJECT_DETAILS Master Specification, Background Automation Jobs (11), Hybrid RAG (BM25 + pgvector cosine), NASA POWER Agroclimatology, Open-Meteo API, Reciprocal Rank Fusion (k=60), REST API Reference (/api/*), Smart India Hackathon SIH25010 Origin (+2 more)

### Community 105 - "MarketContextCard.tsx"
Cohesion: 0.33
Nodes (7): MarketContextCard(), MarketContextCardProps, ContextMarketWeatherResponse, fetchMarketWeatherContext(), PriceContextBlock, SignalDetail, WeatherContextBlock

### Community 106 - "vite"
Cohesion: 0.20
Nodes (7): @tailwindcss/vite@^4.1.14, vite@^6.2.0, @vitejs/plugin-react@^5.0.4, vite@^6.2.0, @tailwindcss/vite, vite, @vitejs/plugin-react

### Community 107 - "SPA Entry & Fonts"
Cohesion: 0.40
Nodes (5): index.html SPA Entry, Indic Multilingual Font Stack (Noto Sans), React Root Mount (/src/main.tsx), Bhashini Indic Translation, Arva Design System

### Community 108 - "Vercel Config"
Cohesion: 0.25
Nodes (7): maxDuration, buildCommand, functions, api/[...path].ts, outputDirectory, rewrites, version

### Community 109 - "flag_quality"
Cohesion: 0.54
Nodes (6): flag_quality(), make_record(), test_flag_quality_missing_price(), test_flag_quality_nonpositive(), test_flag_quality_ok(), test_flag_quality_order_violation()

### Community 110 - "Mandi pipeline (canonicalize, validate, reconcile, aggregate)"
Cohesion: 0.29
Nodes (7): Name canonicalization via alias maps, Mandi pipeline (canonicalize, validate, reconcile, aggregate), mandi_prices table, Reconcile by source_priority, Quality flags (nonpositive, order_violation, missing_price, outlier), upsert_mandi_prices RPC (priority-aware upsert), v_mandi_daily view (median modal across varieties)

### Community 111 - "Deploying"
Cohesion: 0.25
Nodes (7): 1. Supabase (once), 2. Backend on Render, 3. Frontend on Vercel, 4. GitHub Actions secrets (data jobs), 5. Smoke test, 6. Keep it awake and watched (before a demo), Deploying

### Community 112 - "This is to certify that following students:"
Cohesion: 0.25
Nodes (7): 2.3 Comparative Analysis Table, 3.5 Roles and Responsibilities, 5.1 Sustainability Analysis, 5.2 Testing Methodology and Verification, 6.1 Conclusion, 6.2 Future Scope, This is to certify that following students:

### Community 113 - "data.gov.in Agmarknet daily feed (priority 100)"
Cohesion: 0.33
Nodes (6): agmarknet PyPI package 0.2.2 (priority 80), CEDA Agri-Market Data, Ashoka University (priority 50), data.gov.in Agmarknet daily feed (priority 100), data.gov.in pagination trap and demo-key detector, Kaggle Daily Wholesale Commodity Prices seed (priority 10), Tier A — Advisory coverage (6 crops, pre-ingested, fused weather)

### Community 121 - "check-locales.mjs"
Cohesion: 0.33
Nodes (4): dir, en, flat(), load()

### Community 126 - "on"
Cohesion: 0.50
Nodes (4): on, schedule, workflow_dispatch, cron

### Community 127 - "Branch notes — feature/accuracy-and-bugfix-sweep"
Cohesion: 0.29
Nodes (8): Branch notes — feature/accuracy-and-bugfix-sweep, FAO-56 Ch.8 daily root-zone water balance, farm_crop_status daily snapshot, Open issue: farmer endpoints have no authentication, Suggested: weather-driven disease risk alerts (Hutton criteria), Hybrid BM25 + dense retrieval with RRF, Irrigation log (POST/GET /api/farmer/farms/{id}/irrigation), Open issue: personal data (users.json) committed to git

### Community 128 - "MandiRepository"
Cohesion: 0.12
Nodes (15): load_tracked_scope(), dedupe_by_key(), MandiRepository, _live_lookup(), MandiRecord, generate_coverage_report(), run_backfill(), run_ingestion() (+7 more)

### Community 129 - "logging"
Cohesion: 0.17
Nodes (12): AdvisoryAskResponse, AdvisoryComputedContext, AdvisoryFeedbackRequest, ClimateVerdict, CropClimateSuitability, CropKcReference, CropSoilSuitability, CropStageNorm (+4 more)

### Community 131 - "Phase 2 — Backfill + Trend API + Chart Wiring"
Cohesion: 0.53
Nodes (6): Mandi Price History Coverage Report, 50% Coverage Threshold, Markets with <50% Coverage List, All Tracked Crop-Market Pairs at 0% Coverage, Phase 2 — Backfill + Trend API + Chart Wiring, Source Priority Rule

### Community 132 - "primary_order"
Cohesion: 0.40
Nodes (5): primary_order, future, past_archive, past_recent, today

### Community 133 - "KhetMitra: 3-minute demo"
Cohesion: 0.33
Nodes (5): Before you start, If something fails on stage, KhetMitra: 3-minute demo, Taking fresh backup screenshots, The script

### Community 134 - "test_groq_provider.py"
Cohesion: 0.12
Nodes (7): _about_crop(), _Resp, test_fallback_does_not_quote_rice_passage_for_cotton(), test_groq_discovers_live_model_when_configured_ones_are_retired(), post(), test_groq_rotates_keys_and_models(), post()

### Community 135 - "validators"
Cohesion: 0.40
Nodes (5): validators, future, past_archive, past_recent, today

### Community 136 - "Scheduled jobs (ingest_mandi_daily, ingest_weather, reconcile_recent, power_validate, prune)"
Cohesion: 0.40
Nodes (4): GitHub Actions cron scheduler, /api/health/data ops endpoint, ingestion_runs table, Scheduled jobs (ingest_mandi_daily, ingest_weather, reconcile_recent, power_validate, prune)

### Community 137 - "KhetMitra evaluation results"
Cohesion: 0.40
Nodes (4): 1. Advisory answers: KCC-style gold set, 2. Mandi prices: does last week's trend predict next week?, 3. Live smoke test, KhetMitra evaluation results

## Knowledge Gaps
- **73 isolated node(s):** `Smart India Hackathon SIH25010 Origin`, `CLAUDE.md graphify Rules`, `Open issue: farmer endpoints have no authentication`, `Suggested: weather-driven disease risk alerts (Hutton criteria)`, `Open issue: personal data (users.json) committed to git` (+68 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 975 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **26 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `today_ist()` connect `OpenMeteoClient` to `MandiRepository`, `logging`, `Farmer Profiles & Onboarding API`, `datetime`, `Growth Stage & Irrigation Engines`, `generator.py`, `compute_agro_metrics`, `mandi/repository.py`, `snap_to_grid`, `context/service.py`, `routes/market.py`, `fusion.py`, `prune.py`, `routes/advisory.py`, `ingest_imd_agromet.py`, `WeatherRepository`, `test_api_market.py`, `WeatherService`, `.parse_daily`?**
  _High betweenness centrality (0.066) - this node is a cross-community bridge._
- **Are the 28 inferred relationships involving `FarmerRepository` (e.g. with `add_farm_crop()` and `create_farm()`) actually correct?**
  _`FarmerRepository` has 28 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Smart India Hackathon SIH25010 Origin`, `CLAUDE.md graphify Rules`, `Open issue: farmer endpoints have no authentication` to the rest of the system?**
  _73 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `OpenMeteoClient` be split into smaller, more focused modules?**
  _Cohesion score 0.10810810810810811 - nodes in this community are weakly interconnected._
- **Why does `Phase 3 — Weather` connect `fusion.py` to `OpenMeteoClient`, `Weather Strip UI`, `LocationsRepository`, `WeatherService`, `compute_agro_metrics`, `mandi/repository.py`, `snap_to_grid`, `Implementation Plan v2 — Mandi Price + Weather Data Layer`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._
- **Should `schemes.py` be split into smaller, more focused modules?**
  _Cohesion score 0.0989247311827957 - nodes in this community are weakly interconnected._
- **Why does `Phase 3 — Weather` connect `fusion.py` to `OpenMeteoClient`, `Weather Strip UI`, `LocationsRepository`, `WeatherService`, `compute_agro_metrics`, `mandi/repository.py`, `snap_to_grid`, `Data-Layer Plan & Coverage`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._