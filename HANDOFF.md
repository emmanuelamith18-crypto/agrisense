# HANDOFF — read this first, friend 👋

The UI + product side is done. Your part: real database + real API + keys.
The frontend keeps working in offline demo mode the whole time, so nothing breaks
while you build.

## 1. Run it (5 min)

Needs Node 18+. Two terminals:

```bash
# terminal 1 — frontend
cd app && npm install && npm run dev        # → http://localhost:5173

# terminal 2 — backend (optional for now, JSON file DB)
cd server && npm install && npm run dev     # → http://localhost:8080
```

Demo login: `demo@agrisense.in` / `demo1234`.

## 2. Env files (copy, don't invent)

```bash
cp server/.env.example server/.env          # fill in your own keys below
# app side: app/.env.local already exists — only VITE_API_URL matters for now.
# Set VITE_USE_SERVER_AUTH=true only when your Postgres + server are live.
```

| Key | Where to get it | Required? |
|-----|-----------------|-----------|
| `DATABASE_URL` | your Postgres (local or Neon/Supabase) | for production DB |
| `GOV_API_KEY` + `GOV_RESOURCE_ID` | register at **data.gov.in** → Daily Mandi Prices resource | for LIVE mandi prices (else clearly-labelled sample data) |
| `LLM_ENDPOINT` + `LLM_API_KEY` (+`LLM_MODEL`) | your LLM provider, OpenAI-compatible | for real AI advice (else rule-based demo mode) |

Never put `GOV_*`/`LLM_*` keys in `app/.env*` — browser code is public.
They stay server-side only.

## 3. Your build list (in order)

1. **Postgres**: `DATABASE_URL` → `prisma migrate dev` (schema mirrors the
   JSON tables 1:1 in `server/prisma/schema.prisma`) → replace `server/src/db.ts`
   read/write with PrismaClient. Keep all response shapes in `ENDPOINTS.md`.
2. **bcrypt** passwords (cost 12). Demo-hash rows: re-hash on next login.
3. **Device tokens**: store hashed, show once at registration.
4. **CORS**: lock to `WEB_ORIGIN` in prod. Rate-limit auth + ingestion.
5. **Frontend migration**: follow the pattern in `app/src/lib/service.ts`
   (auth already done). Pages to migrate off localStorage: Farm, Soil, Crops,
   Finance, Advisor, Reports. Market already tries the server proxy first.
6. Flip `VITE_USE_SERVER_AUTH=true`, test signup → login → dashboard on a
   fresh browser profile.
7. **Don't auto-seed demo data for real users** (currently `Onboarding`
   seeds simulator + expenses for everyone — restrict to the demo account).

## 4. Repo hygiene

- `.gitignore` already excludes `node_modules/`, `dist/`, `.env*`, `server/data/`.
- Commit secrets nowhere. Rotate anything that was ever pasted in chat.

## 5. What "done" looks like

- [ ] Signup/login hits Postgres, survives server restart
- [ ] All `ENDPOINTS.md` routes return the documented shapes
- [ ] `VITE_USE_SERVER_AUTH=true` works end-to-end on a clean profile
- [ ] Live mandi row shows LIVE + real reporting date (or honest sample label)
- [ ] Advisor shows LIVE (not DEMO) with an LLM key set
- [ ] No `.env` file committed (`git log --all -p | grep API_KEY` is empty)
