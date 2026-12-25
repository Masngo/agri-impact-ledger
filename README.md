# Agri Impact Ledger (AFI Global v2.0)

![Maize ZW RMSE](https://img.shields.io/endpoint?url=https%3A%2F%2Fmasngo.github.io%2Fagri-impact-ledger%2Fdocs%2Fmetrics-badge.json)

[![CI](https://github.com/Masngo/agri-impact-ledger/actions/workflows/ci.yml/badge.svg)](https://github.com/Masngo/agri-impact-ledger/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-2e7d32)](https://github.com/Masngo/agri-impact-ledger/blob/main/LICENSE)
[![Demo: Vercel](https://img.shields.io/badge/Demo-Vercel-0288d1)](https://agri-impact-ledger.vercel.app/)
[![Countries: 194 Packs](https://img.shields.io/badge/Countries-194%20Packs-00796b)](#country-pack-rollout)
[![Telemetry: NASA POWER](https://img.shields.io/badge/Telemetry-NASA%20POWER-ef6c00)](https://power.larc.nasa.gov/)
[![Data: HarvestStat Africa](https://img.shields.io/badge/Data-HarvestStat%20Africa%20v1.0-2e7d32)](https://data.humdata.org/dataset/7fa9576d-3ccb-4a99-91e8-7c5650d86539/resource/acaf06d1-0d22-44ef-8c24-9aa5af560e16/download/hvstat_africa_data_v1.0.csv)

**Agri Impact Ledger** is an international agricultural intelligence platform and monorepo built around **Agriculture For Impact (AFI)**. It pairs a tiered ISO-3166 rollout (`ZW` -> `SADC` -> `Africa` -> `Global`) with NASA POWER weather/NDVI risk modeling, a chained SHA-256 harvest ledger for agricultural credit scoring, and an interactive dashboard.

## Key Features

- **194-Country Explorer (`afi_global_dashboard_v3.html`):** Sticky, searchable sidebar with tier filters (`All`, `ZW`, `SADC`, `Africa`, `Global`), local vs. ISO baseline badges, currency/area-unit metadata, and staple crop chips.
- **Live Telemetry & Streaming Charts:** Rolling SVG rainfall/temperature chart with `Online Mode / Offline Queue` toggling, live stream pause/resume, and Drought Watch vs. Optimal Rain simulation.
- **Verifiable SHA-256 Harvest Ledger:** Client-side Web Crypto API block chaining with copyable hashes and dynamic credit score/grade calculation.
- **Containerized Monorepo Architecture:** Designed for Next.js (`apps/web`), Express (`services/api`), FastAPI (`services/ndvi`), PostgreSQL, and shared country packs.

## Repository Layout

```text
agri-impact-ledger/
├── apps/web/                        # Next.js web application
├── services/api/                    # Express API & ledger endpoints
├── services/ndvi/                   # FastAPI NASA POWER / NDVI service
├── packages/country-packs/          # ISO-3166 country pack definitions
├── docs/index.html                  # GitHub Pages static dashboard build
├── afi_global_dashboard_v3.html     # Standalone interactive dashboard
├── LICENSE                          # MIT License
└── README.md
```

## Quick Start

Open the standalone dashboard:

```bash
start afi_global_dashboard_v3.html
```

Or run the Docker stack:

```bash
docker compose up -d web && start http://localhost:3000
```

## License

Released under the MIT License.

## Badges & External Links

[![Live Dashboard](https://img.shields.io/badge/LIVE%20DEMO-Vercel-0284c7?style=for-the-badge&logo=vercel&logoColor=white)](https://agri-impact-ledger.vercel.app/)
[![CI Pipeline](https://img.shields.io/badge/CI-GitHub%20Actions-16a34a?style=for-the-badge&logo=githubactions&logoColor=white)](https://github.com/Masngo/agri-impact-ledger/actions)
[![NASA POWER](https://img.shields.io/badge/TELEMETRY-NASA%20POWER-d97706?style=for-the-badge&logo=nasa&logoColor=white)](https://power.larc.nasa.gov/)
[![Web Crypto](https://img.shields.io/badge/LEDGER-SHA--256%20Crypto-7c3aed?style=for-the-badge&logo=letsencrypt&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/digest)
[![ISO 3166](https://img.shields.io/badge/ROLLOUT-194%20ISO--3166%20PACKS-0f766e?style=for-the-badge&logo=openstreetmap&logoColor=white)](https://www.iso.org/iso-3166-country-codes.html)
[![Docker](https://img.shields.io/badge/STACK-Docker%20Compose-2496ed?style=for-the-badge&logo=docker&logoColor=white)](https://docs.docker.com/compose/)
[![License](https://img.shields.io/badge/LICENSE-MIT-be123c?style=for-the-badge&logo=open-source-initiative&logoColor=white)](./LICENSE)
[![Devpost](https://img.shields.io/badge/SHOWCASE-Devpost-003e54?style=for-the-badge&logo=devpost&logoColor=white)](https://devpost.com/dewhemasango)

## Country Pack Rollout

| Tier | Scope | Notes |
| :--- | :--- | :--- |
| **Home** | Zimbabwe (`ZW`) | Pinned first with local market and regulatory metadata |
| **SADC** | Southern Africa | Regional wholesale markets and crop baselines |
| **Africa** | Continental | Expanded national baselines across African markets |
| **Global** | Worldwide | 194-nation ISO-3166 coverage for cross-border comparison |

## Research Benchmark (Maize: ZW → SADC)

> Research plan. Current measured results are under [Model performance](#model-performance).

[![Benchmark](https://img.shields.io/badge/Benchmark-Maize%20ZW%20%E2%86%92%20SADC-2e7d32)](#research-benchmark-maize-zw--sadc)
[![Validation](https://img.shields.io/badge/CV-Spatial--Temporal%20%2B%20Transfer-1565c0)](#experimental-protocol)
[![Lineage](https://img.shields.io/badge/Lineage-SHA--256%20Ledger-455a64)](#experimental-protocol)

**Research Question:** To what extent does combining NASA POWER meteorological telemetry with satellite-derived vegetation indicators (NDVI/EVI anomalies) improve maize yield prediction (`kg/ha`) and drought-risk calibration across Zimbabwe (`ZW`) districts and SADC transfer cohorts?

### Experimental Protocol
* **Scope & Progression:** Stage 1 anchors on Zimbabwe (`ZW`) district-level (`ADM2`) maize with `ADM1` provincial fallback and Natural Farming Region (`NR I–V`) grouping, progressing through SADC (`ZM`, `MW`, `ZA`, `MZ`, `TZ`, `BW`), continental Africa, and 194-nation ISO-3166 packs.
* **Validation Splits:** `GroupKFold` by agro-ecological zone (spatial) plus latest-season holdout and zero-shot `ZW → SADC` transfer evaluation (temporal/regional).
* **Planned evaluation (not yet run):** Median climatology vs. LightGBM regressor/classifier; yield tracked via `RMSE` and `MAE` (`kg/ha`), drought risk via `ROC-AUC` and `Brier score`.
* **Dataset & Ledger Lineage:** Every run records `dataset_sha256` and `source_type` (`official_crop_cut`, `extension_verified`, `statistical_baseline`, `self_reported`) in `services/ndvi/eval/metrics.json` so unverified entries stay separated from training labels.

### Key Pipeline Artifacts
* `scripts/prepare_zw_maize.py`: prepares provincial maize data and baseline scores
* `scripts/train_zw_maize.py`: fetches NASA POWER rainfall and tests the rainfall model
* `scripts/build_metrics_badge.py`: builds the README badge from the results
* `scripts/verify_maize_pipeline.py`: CI smoke test

Not yet built: the record schema and the NDVI, feature and LightGBM pipelines in the research plan.

## Model performance

Zimbabwe provincial maize, tested on 2015-2023 using only earlier years for each prediction.

| Method | RMSE (kg/ha) | MAE (kg/ha) |
|---|---|---|
| Province average (baseline) | 425.6 | 318.5 |
| Rainfall model (Oct-Mar) | 445.4 | 272.9 |

The rainfall model lowers MAE but not RMSE, so it does not yet clearly beat the baseline. It is a season-end estimate using one rainfall point per province. Not for farming or credit decisions.

Data: HarvestStat Africa v1.0 (Lee et al., 2025, Scientific Data) and NASA POWER.
