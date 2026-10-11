# AgriSense — Sense the soil. Plan the season. Grow with confidence.

Working app in `./app` (Vite + React 19 + TS + Tailwind v4 + Recharts + Lucide + React Router).
Production API in `./server` (Express + TS, file-JSON dev DB, Prisma Postgres schema ready).
Design follows `prd.md` Sec 4 + `logosource.jpeg` (forest green / cream), NOT the Dala dark theme in `DESIGN.md` (kept as layout inspiration only).

## Run locally (frontend only, offline mode)
```bash
cd app
npm install
npm run dev   # http://localhost:5173
npm run build && npm run preview
```

## Run full stack (frontend + API)
```bash
cd server && npm install && cp .env.example .env && npm run dev  # :8080
cd ../app && echo "VITE_API_URL=http://localhost:8080" > .env.local && npm run dev
```
Market page then prefers the server proxy (secret keys stay server-side); without `GOV_*` keys it serves labelled sample data.

## Demo
- Login page → “Try Demo Account” (`demo@agrisense.in` / `demo1234`) — isolated demo farm + simulated sensor + expenses.
- Or Signup → Onboarding (state/district, farm size, soil, irrigation, crop, sensor) → Dashboard.

## Flows covered (PRD Sec 19)
1. Register → onboarding → dashboard ✓
2. Add field + crop cycle (`Crop Management`) ✓
3. Register simulated sensor (`Soil Monitoring` → Register + Run simulator) ✓
4. Dashboard charts (soil + expenses) ✓
5. AI advice (`AI Crop Advisor` — DEMO rule-based, follow-up chat, history) ✓
6. Expenses + sales → profit/cost-acre/break-even (`Financial Planner`, INR) ✓
7. Market search/filter/compare (`Market Prices`, sample-labelled) ✓
8. Activities schedule + mark done ✓
9. Reports CSV export + print ✓
10. Settings (language/unit, logout, delete data) ✓

## Data integrity
- Every simulated/sample block carries `SIMULATED` / `SAMPLE` badge + source + date.
- Low-cost probe: only moisture treated as measured; temp/pH labelled simulated until capable hardware registered.
- Market wholesale prices never shown as retail/guaranteed; MSP shown separately.

## Going live (env — never in browser source)
```bash
VITE_GOV_API_KEY=       # data.gov.in API key
VITE_GOV_RESOURCE_ID=  # “Current Daily Price … Mandi” resource id
VITE_WEATHER_API_KEY=  # Open-Meteo / IMD (authorized)
VITE_LLM_ENDPOINT=     # server LLM proxy URL (keys stay server-side)
```
- `src/lib/govData.ts` already tries `https://api.data.gov.in/resource/{ID}` then falls back to sample. Move to a server proxy + Postgres cache (`market-price records` table) for pagination, retry, rate-limit, dedupe before production.
- Auth here is localStorage demo (hashed). Production: Node + Postgres + Prisma per `prd.md` Sec 16–17 (`users, farms, fields, crop_cycles, sensor_devices, sensor_readings, activities, expenses, income, ai_recommendations, market cache, notifications, preferences`) with server authZ.
- ESP32 ingest contract is shown in Soil page: `POST /api/sensors/:deviceId/readings` with device token, payload validation, farm association.

## Structure
```
app/src/
  lib/types.ts store.ts data.ts govData.ts advisor.ts
  components/ui.tsx Layout.tsx
  pages/Landing.tsx Auth.tsx Onboarding.tsx
  pages/app/Overview.tsx Farm.tsx Soil.tsx Advisor.tsx Crops.tsx Finance.tsx Market.tsx Reports.tsx
```

## Next (production readiness)
- Server: Express/Fastify + Prisma/Postgres, device-token auth, LLM proxy, Agmarknet cron cache.
- PWA + Hindi/Punjabi/Marathi strings, PDF reports, push/SMS alerts.
