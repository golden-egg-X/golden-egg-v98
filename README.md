# GOLDEN EGG — powered by XKM (Starter)

A starter repository for a Telegram Mini App game with a virtual-only economy.
This is an MVP foundation, not a production-ready financial or crypto product.

## Included
- `frontend/`: React + TypeScript + Vite mobile-first Mini App UI
- `backend/`: FastAPI API with demo mode and server-side virtual game logic
- `database/schema.sql`: PostgreSQL starter schema (not used by the Worker)
- `bot/`: minimal Telegram bot launcher
- `cloudflare/`: Cloudflare Worker API and D1 migration files
- `wrangler.jsonc`: Cloudflare Workers + static assets configuration
- `0_BOSHLASH_QOLLANMA.md`: step-by-step free deployment guide (Uzbek)
- `.env.example`: configuration template

## Important boundaries
- GOLD is an internal, non-transferable demo game point.
- XP is progression only.
- XKM is displayed as a placeholder until a TON Jetton is actually deployed and verified.
- No deposits, withdrawals, cash prizes, paid chance-based play, or fabricated live transactions are implemented.
- Referral counts in demo mode are simulated only. Production referral verification must use Telegram's authenticated user identity and server-side checks.
- Do not deploy a token or accept funds based on this starter.

## Requirements
- Node.js 20+
- Python 3.11+
- PostgreSQL 15+ (optional for the first local demo)

## Local run
```bash
cp .env.example .dev.vars
wrangler d1 migrations apply golden-egg-db --local
cd frontend && npm install && npm run build && cd ..
wrangler dev            # http://localhost:8787
# optional hot reload, in a second terminal: cd frontend && npm run dev
```

## Tests (Node 22+, no packages needed)
```bash
node --experimental-sqlite --experimental-strip-types --test tests/worker.test.ts
```
The test harness adapts D1 numbered placeholders to Node SQLite named parameters; this is only a local test adapter, not a production query change.

## Deploy
See [`0_BOSHLASH_QOLLANMA.md`](0_BOSHLASH_QOLLANMA.md).

`backend/` (FastAPI) is the old single-profile demo. The current frontend does
not use it; the Cloudflare Worker is the only supported API.

## Still required before a public launch
Rate limiting, fake-account detection, admin panel, audit tooling, backups,
privacy policy/terms and a legal review. XKM is not deployed.

## Global ecosystem direction
The owner selected a global ecosystem with a future community-governed economy and incremental delivery. Read [`docs/GLOBAL_ECOSYSTEM_BLUEPRINT.md`](docs/GLOBAL_ECOSYSTEM_BLUEPRINT.md) for the product pillars, safety boundaries, staged roadmap and immediate next task. This direction is not approval to launch or sell XKM.

## Next AI handoff — unfinished work
Read [`docs/NEXT_AI_HANDOFF.md`](docs/NEXT_AI_HANDOFF.md) first when continuing this repository. It is the authoritative checklist of unfinished features, verification gaps, launch blockers and recommended execution order. Items listed there are NOT implemented unless separately marked and verified in `docs/FEATURE_STATUS.md`.

## Master AI development prompt
Read `docs/MASTER_DEVELOPMENT_PROMPT.md` before making project changes. It contains the full product specification and execution rules for continuing development safely and systematically.

## Growth API (implemented, UI pending)
- `GET /api/campaigns` — active campaign list and caller participation state.
- `GET /api/campaigns/detail?id=<campaign_id>` — active campaign details.
- `POST /api/campaigns/join` — body `{ "id": "campaign_id" }`; idempotent join.
- `POST /api/events` — allow-listed product telemetry (`event`, optional `source`, optional `properties`).
Campaign records must be created through a controlled database/admin workflow; no public campaign-creation endpoint exists. Joining a campaign does not mint or award GOLD/XKM.

The Home screen includes active campaign cards. The Friends screen supports native sharing where available and clipboard fallback. Campaign and referral interactions emit allow-listed telemetry; no wallet address or message content is collected by the UI.


## Admin operations API (implemented; dashboard pending)
Configure the comma-separated Telegram numeric IDs in the Worker setting `ADMIN_TELEGRAM_IDS`. Only those signed Telegram accounts can call:
- `GET /api/admin/metrics?days=7|30|90` — aggregate growth metrics.
- `GET /api/admin/fraud` — open/reviewing fraud flags (no user IDs/private details returned).
- `POST /api/admin/fraud/update` — `{ "id": 1, "status": "reviewing|resolved|dismissed" }`.
- `POST /api/admin/fraud/scan` — runs two conservative rules (10+ invitees in 24h; 10+ invitees in 7 days with 90%+ inactive). Creates `review` flags only, idempotently; never blocks or penalizes accounts. Thresholds are unvalidated.
Admin actions are recorded in `admin_audit_logs`. Set the allow-list as a protected Worker secret/setting; do not commit real Telegram IDs. The admin dashboard, 2FA, scheduled fraud detection and live deployment checks are still pending.


## Admin dashboard UI (in progress)
The Profile page now attempts to load the protected admin metrics endpoint. Authorized operators see 7/30/90-day aggregate metrics, campaign/event summaries and a fraud review queue. Fraud status changes use the existing server-side audit endpoint. Unauthorized users do not receive admin data. The frontend dependency install timed out in the current build environment, so run `cd frontend && npm install && npm run build` before deployment. Add Cloudflare Access/2FA before exposing any production admin workflow.


## Referral 2.0 funnel API
- `GET /api/referrals/funnel` — authenticated aggregate counts for referral-link share actions, registered invitees, verified invitees (at least one distinct UTC day with a server-recorded egg opening), and active invitees (at least three distinct UTC days).
- The endpoint never returns invitee IDs or profile data. `shares` counts share actions, not unique link clicks. Activity thresholds measure engagement and do not prove unique human identity.
- The Friends-screen funnel UI and stronger automated abuse detection are still pending.

## Community governance MVP (consultative only)
- `GET /api/governance/proposals` — authenticated proposal list and aggregate vote counts.
- `POST /api/governance/proposals` — submit a proposal (`title`, `description`, `category`); one proposal per Telegram account per 24 hours, initially in discussion.
- `POST /api/governance/vote` — one vote per Telegram account per proposal (`for`, `against`, `abstain`).
- Admin-only `POST /api/admin/governance/open` and `/close` — body `{ "proposal_id": 1 }`; opening starts a seven-day vote. State changes and admin audit writes share a D1 batch.
- DAO tab supports proposals and voting; Profile admin section supports moderation.

This is an off-chain consultation model, not token-weighted voting, not proof of one-human-one-account, and not a binding DAO. It cannot move treasury funds, change tokenomics, or execute contract upgrades. Do not launch token governance before tokenomics approval, legal review, verified token infrastructure and independent security review.


## UI refresh — v24
- Home is now a focused, game-first screen centered on the daily egg.
- Collection moved to Tasks; active campaigns moved to Friends.
- After the server confirms the single daily egg opening, a 10-minute tap session starts.
- Tap count and session start are stored in the browser for that UTC day so a refresh does not restart the timer.
- Taps are currently an engagement counter only. They do not mint GOLD or XP; balances and rewards remain server-authoritative.
