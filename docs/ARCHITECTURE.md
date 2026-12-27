# Architecture

## Current starter
- Frontend: React + TypeScript + Vite (`frontend/`).
- API: FastAPI (`backend/app/main.py`).
- Database: PostgreSQL schema starter (`database/schema.sql`), not yet wired to the API.
- Telegram bot: setup notes only; no bot process is implemented.
- Blockchain: TON/XKM are placeholders; no wallet or contract integration exists.

## Current demo request flow
1. React requests `GET /api/me` for the shared demo profile.
2. React requests `POST /api/game/open-egg` to open the free egg.
3. FastAPI applies a fixed virtual reward and a process-local UTC-day guard.
4. React renders the returned profile. If the API fails, the UI does not award a client-side reward.

## Trust boundaries and limitations
- The profile and daily guard are process-local memory shared by all visitors. Restarting the API resets the guard and balances; multiple workers do not share state.
- There is no Telegram authentication. Never expose this demo API as a production game service.
- PostgreSQL schema is not connected, and no durable ledger/idempotency transaction exists yet.
- XKM is not deployed or verified. GOLD and XP are virtual-only and are never converted to XKM.

## Intended production flow
Telegram Mini App `initData` -> backend cryptographic verification and freshness checks -> authenticated internal user ID -> PostgreSQL transaction/repository -> immutable game ledger and derived balances. All reward, task, referral and admin authorization decisions remain server-side. Redis may later support distributed rate limits/cache, but PostgreSQL remains authoritative for balances and idempotency.


## Cloudflare deployment option
For a no-separate-server demo deployment, Cloudflare Workers serves `frontend/dist` as static assets and routes `/api/*` to `cloudflare/worker.ts`. Cloudflare D1 stores a single shared demo profile and a unique UTC-date egg claim. `backend/` remains the local FastAPI development API. This is not yet a multi-user production architecture.
