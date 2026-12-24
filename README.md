# AFI Global v2.0 — Agriculture For Impact

Modular, offline-first agricultural intelligence and verification platform designed for a **tiered global rollout**:

**Zimbabwe (`ZW`, Home) → SADC → Africa → Global (195+ ISO-3166 territories)**

## Architecture

- **`apps/web`** — Next.js App Router operator dashboard with rollout tier pills (`All`, `ZW`, `SADC`, `Africa`, `Global`), live country search, `Verified Local Pack` vs `Global Baseline` badges, farmer registration, and SHA-256 harvest ledger entry.
- **`services/api`** — Express/TypeScript API serving:
  - `GET /api/countries?q=&tier=`
  - `GET /api/country/:code`
  - `POST /api/farmers/register`
  - `GET /api/farms/:id/risk?days=14`
  - `POST /api/verified/records` (SHA-256 hash-chained harvest ledger)
  - `GET /api/verified/:farmerId/credit-score`
- **`services/ndvi`** — FastAPI telemetry service integrating NASA POWER rainfall/temperature and NDVI vigor assessment with graceful offline fallback.
- **`packages/country-packs`** — Two-tier country registry powered by `world-countries` with hand-crafted verified local packs (`ZW`, `ZM`, `MW`, `ZA`, `MZ`, `KE`, `IN`) and an `overrides/` folder for all ISO-3166 baseline territories.
- **`db/init.sql`** — PostgreSQL schema with seeded Zimbabwe data (**Mbare Plot A**).

## Quick Start

```bash
cp .env.example .env
npm install
npm run generate:overrides   # Generates ISO-3166 baseline JSONs into packages/country-packs/overrides/
npm run validate:packs       # Validates JSON integrity & prints tier counts
docker compose up --build -d
bash scripts/smoke-test.sh   # End-to-end health & API verification
```

- **Web Dashboard:** http://localhost:3000
- **Express API:** http://localhost:4000
- **FastAPI NDVI/Weather:** http://localhost:8000/docs
