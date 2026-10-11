# API Contract — AgriSense backend

The frontend's swap pattern lives in `app/src/lib/service.ts` (auth done, rest
following the same shape). The Express server in `server/src/index.ts` already
implements everything below against a JSON file DB. **Your job: keep these
shapes identical while replacing the storage with Postgres (+ Prisma schema in
`server/prisma/schema.prisma`) and real password hashing.**

Base URL: `VITE_API_URL` (e.g. `http://localhost:8080`).
Auth: `Authorization: Bearer <token>` unless marked PUBLIC.

## Already consumed by the frontend ✅
| Method | Path | Auth | Body / Query | Returns |
|--------|------|------|--------------|---------|
| POST | `/api/auth/signup` | PUBLIC | `{name, email, password}` (min 6) | `{user: {id, name, email}, token}` · 409 if email taken |
| POST | `/api/auth/login` | PUBLIC | `{email, password}` | `{user: {id, name, email}, token}` · 401 if bad |
| POST | `/api/auth/forgot` | PUBLIC | `{email}` | `{ok: true, message}` (never leak account existence) |
| GET | `/api/market?commodity=&state=&limit=&refresh=1` | PUBLIC | filters + `refresh=1` bypasses cache | `{records: MandiRow[], live: bool, updatedAt, source}` |

`MandiRow = {commodity, variety, state, district, market, minPrice, maxPrice,
modalPrice, unit ("₹/quintal"), date (reporting date, NOT today unless it is),
source}`. Never rename these keys — the UI maps them directly.

## Implemented server-side, frontend not yet calling (migrate next) 🔶
Same auth header. All scoped: users only ever see their own farms (`ownFarm`
checks in `server/src/auth.ts` — keep them, they're the whole security model).

| Method | Path | Body | Returns |
|--------|------|------|---------|
| GET | `/api/health` | — | `{ok: true, time}` |
| GET/POST | `/api/farms` | `{name, size, unit, soilType, irrigation, state, district}` | list / `{id}` |
| GET/POST | `/api/fields` | `{farmId, name, crop, variety, sowingDate, expectedHarvest, area}` | list / `{id}` |
| GET | `/api/sensors` | — | list (includes `deviceId`, `status`, thresholds) |
| POST | `/api/sensors/register` | `{farmId, name}` | `{id, deviceId, deviceToken}` (show token ONCE) |
| POST | `/api/sensors/:deviceId/readings` | device token, NOT user token. `{soilMoisture 0–100 req, soilTemperature, soilPH, timestamp}` | `{ok: true, id}` · 401 bad token, 404 unknown device |
| GET | `/api/sensors/:id/readings?limit=` | user token | `Reading[]` (max 1000) |
| POST | `/api/sensors/:id/simulate` | `{hours}` (max 200) | `{ok: true, generated, simulated: true}` |
| POST | `/api/expenses` | `{farmId, category, amount, date, notes}` | `{id}` |
| POST | `/api/income` | `{farmId, quantity, pricePerUnit, date}` | `{id, total}` (server computes total) |
| GET | `/api/finance/summary?farmId=` | — | `{totalCost, revenue, profit}` |
| POST | `/api/advisory` | `{farmId, inputs}` | `{id, …advice fields, demoMode}` (LLM when `LLM_*` set, else rules) |
| GET | `/api/advisory` | — | last 50 advice rows |
| GET/POST | `/api/activities` | `{fieldId, title, type, dueDate}` | list / `{id}` |
| GET | `/api/reports/finance.csv?farmId=` | — | CSV download |

Advice fields: `summary, soilSuitability, irrigation, fertilizer, care, risks,
nextSteps, confidence`. Keep them — the UI renders each as a section.

## Rules for your rewrite
1. **Don't change response shapes.** Frontend breaks silently otherwise.
2. **Keep `ownFarm` scoping on every farm-child route.** It's the authorization.
3. **Passwords: bcrypt** (cost 12), not the demo `hashPw`. Migrate existing rows by re-hash-on-next-login.
4. **Device tokens**: random 256-bit, stored hashed, shown once at registration.
5. **Market cache**: keep TTL logic (`MARKET_TTL_MIN`), cap table at ~5000 rows.
6. **Rate-limit** auth + ingestion routes; lock CORS to `WEB_ORIGIN` in production.
