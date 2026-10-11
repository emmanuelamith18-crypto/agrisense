# AgriSense Server — production API layer

Express + TypeScript. File-JSON persistence by default (`./data/db.json`); Prisma Postgres schema in `./prisma/schema.prisma` for production swap.

## Run
```bash
npm install
cp .env.example .env   # fill GOV_API_KEY etc. as needed
npm run dev    # :8080 with tsx watch
npm run build && npm start
```

## Endpoints (all verified 2026-10-11)
| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/api/health` | — | liveness |
| POST | `/api/auth/signup` | — | `{name,email,password}` → `{user,token}` |
| POST | `/api/auth/login` | — | → `{user,token}` |
| POST | `/api/auth/forgot` | — | always-ok (no leak) |
| GET/POST | `/api/farms` | user Bearer | farm CRUD scope |
| GET/POST | `/api/fields` | user Bearer | 403 if not your farm |
| GET | `/api/sensors` | user Bearer | own farms only |
| POST | `/api/sensors/register` | user Bearer | → `{id, deviceId, deviceToken}` |
| POST | `/api/sensors/:deviceId/readings` | **device** Bearer | `{soilMoisture 0–100 req, soilTemperature, soilPH, timestamp}` → 401 on bad token |
| GET | `/api/sensors/:id/readings?limit=` | user Bearer | latest N |
| POST | `/api/sensors/:id/simulate` | user Bearer | `{hours}` clearly `simulated:true` |
| POST | `/api/expenses`, `/api/income` | user Bearer | |
| GET | `/api/finance/summary?farmId=` | user Bearer | `{totalCost, revenue, profit}` |
| POST/GET | `/api/advisory` | user Bearer | LLM proxy if `LLM_ENDPOINT+LLM_API_KEY`, else rule demo (`demoMode:true`) |
| GET | `/api/market?commodity&state&limit&refresh=1` | — | live→cache→sample; `{records, live, updatedAt, source}` |
| GET/POST | `/api/activities` | user Bearer | |
| GET | `/api/reports/finance.csv?farmId=` | user Bearer | CSV export |

## ESP32 firmware contract
```
POST /api/sensors/AS-SENSOR-XXX/readings
Authorization: Bearer <deviceToken from register>
Content-Type: application/json
{"deviceId":"AS-SENSOR-XXX","soilMoisture":34.5,"soilTemperature":27.2,"soilPH":6.4,"timestamp":"ISO-8601"}
```

## Env
See `.env.example`. Key points:
- `GOV_API_KEY` + `GOV_RESOURCE_ID` (data.gov.in Daily Mandi Prices) → live market, else labelled SAMPLE. `MARKET_TTL_MIN` cache, `MARKET_REFRESH_MIN>0` enables cron refresh. Retry 3×, 12s timeout, 429 backoff, dedupe `commodity|market|date`, cap 5000 rows.
- `LLM_ENDPOINT` + `LLM_API_KEY` (+`LLM_MODEL`) → real advisory proxy; keys never leave server. Without them: demo rules, `demoMode:true`.
- `DATABASE_URL` → use Prisma (`prisma migrate dev`) and replace `src/db.ts` with PrismaClient; JSON file is dev-only.

## Acceptance (PRD Sec 22G)
1. With `GOV_*` set: `GET /api/market` returns `live:true`, prices match source response. Without: `live:false` + sample notice, never faked as live.
2. Filters commodity/state/limit verified; failure path returns sample + source string.
3. Frontend (`VITE_API_URL`) prefers this proxy; direct data.gov.in only as fallback; offline sample otherwise.
