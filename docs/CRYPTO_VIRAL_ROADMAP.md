# Golden Egg XKM — Crypto + Viral Growth Roadmap

**Purpose:** product and engineering handoff for the next AI developer.
**Decision date:** 2026-12-24
**Status:** planning baseline; only the database foundation migration in this document's scope is added. No new user-facing feature is claimed as implemented.

## 1. Product direction

Golden Egg XKM is a Telegram Mini App ecosystem with a crypto-ready direction and viral growth as its first priority. The goal is sustainable, community-led growth through useful product loops—not token-price promises, paid recruitment, spam, or speculative rewards.

Product principles:
- Give users a valuable reason to return even when they do not invite anyone.
- Reward verified product participation, not raw invite counts alone.
- Make token supply, allocations, treasury movements and on-chain activity independently verifiable.
- Separate virtual game points from blockchain assets.
- Make privacy, anti-abuse, and transparent rules part of the MVP.

## 2. Existing repository facts — preserve these

The current supported deployment path is **Cloudflare Workers + D1 + static React/Vite assets**:
- `frontend/`: React + TypeScript + Vite.
- `cloudflare/worker.ts`: current API and server-authoritative game/referral logic.
- `cloudflare/telegram.ts`: Telegram Mini App `initData` verification.
- `cloudflare/migrations/`: D1 schema migrations.
- `backend/` and `database/schema.sql`: legacy FastAPI/PostgreSQL starter; not the current deployed API path.
- Existing Worker tests: `tests/worker.test.ts`.

Do not replace the stack or move balances to the legacy PostgreSQL schema without an explicit, documented architecture decision. Read `ARCHITECTURE.md`, `DECISIONS.md`, `FEATURE_STATUS.md`, and `SESSION_2026-12-24.md` before coding.

Current implemented foundations include authenticated per-user Worker endpoints, virtual GOLD/XP ledger, daily egg/tasks, signed Telegram referral attribution, leaderboards, egg collections, and server-derived achievement claim endpoints. Achievements UI is not yet integrated.

## 3. Viral growth loop — first priority

Implement in this order:

1. **Referral 2.0**
   - Keep the existing signed Telegram `start_param` referral binding.
   - Add referral funnel states: invited, registered, verified, active.
   - Count a referral as active only after genuine product use on distinct days.
   - Prevent self-referral, duplicate attribution, repeated claims, and obvious automation.
   - Do not reward multi-level/downline recruitment.
   - Never gate withdrawals, account access, or core functionality on inviting others.
2. **Shareable identity**
   - Public profile card with privacy controls, achievements, level and optional clan identity.
   - Share links/QR codes; do not expose private balances or wallet secrets.
3. **Community campaigns**
   - Time-bounded campaigns with transparent goals, eligibility, reward budget and status.
   - Reward meaningful, verifiable product actions; do not fabricate social engagement.
4. **Retention**
   - Daily/weekly missions, streaks and achievements with clear rules.
   - Notifications must be opt-in, rate-limited and useful.
5. **Growth analytics**
   - Measure acquisition source, invite conversion, activation, D1/D7/D30 retention, DAU/WAU/MAU, suspicious activity and reward cost.
   - Use aggregate analytics where possible; minimize personal data.

## 4. Crypto trust layer — build after growth foundations

- **Wallet connection:** TON Connect, wallet address verification and read-only balance display first.
- **Explorer/transparency page:** only show verified contract addresses, supply, allocations and on-chain transactions from trusted chain data.
- **Tokenomics:** treat the previously mentioned 500,000,000 XKM and allocation percentages as an unapproved proposal, not a finalized token specification. Obtain explicit owner approval after legal, economic and security review.
- **No fabricated token:** no contract address, balance, transaction, listing, liquidity or burn event may be invented.
- **No automatic conversion:** GOLD and XP remain virtual and cannot silently convert into XKM.
- **Staking/marketplace/DAO:** defer until there is a real asset, clear utility, sustainable funding, threat model, legal review and independent contract audit.
- **Mainnet launch gate:** approved tokenomics, testnet validation, metadata verification, independent security review, operational key custody plan, incident response and jurisdiction-specific legal review.

## 5. First implementation milestones

### Milestone A — Growth data foundation
- [x] Add D1 migration for campaign records, campaign participation, privacy-conscious product events and moderation/fraud flags.
- [x] Add authenticated campaign read/join API.
- [x] Add event ingestion with strict allow-listed event types and a basic per-user database guard; edge-level rate limiting remains required.
- [x] Add aggregate growth analytics endpoint for authorized admins only.
- [ ] Add retention and data deletion policy.

### Milestone B — Referral 2.0
- [ ] Add referral funnel API and user-facing status.
- [ ] Add deterministic activation criteria based on existing server ledger.
- [ ] Add anti-abuse signals and manual review workflow.
- [ ] Add referral UI and share/QR affordances.
- [ ] Add tests for self-referral, duplicate attribution, replay, multi-account abuse and idempotency.

### Milestone C — Community campaigns
- [ ] Campaign list/detail UI.
- [ ] Join/leave rules and eligibility.
- [ ] Server-verified progress.
- [ ] Fixed, capped virtual rewards with ledger idempotency.
- [ ] Admin moderation and audit trail.

### Milestone D — TON read-only connection
- [ ] Integrate current official TON Connect SDK documentation.
- [ ] Verify wallet ownership via a nonce/challenge flow; never trust a client-supplied address alone.
- [ ] Store public wallet address only when user consents.
- [ ] Display verified Jetton balance only after contract address is approved.
- [ ] Add testnet integration tests; no mainnet deployment in this milestone.

## 6. API design proposals — not implemented yet

Use existing route conventions in `cloudflare/worker.ts`. Suggested routes:
- `GET /api/campaigns`
- `POST /api/campaigns/:id/join`
- `GET /api/referrals/funnel`
- `GET /api/growth/summary` (admin only)
- `POST /api/events` (strict allow-list; authenticated; rate-limited)
- Later: `POST /api/wallet/challenge`, `POST /api/wallet/verify`, `GET /api/wallet`

These are proposals, not existing endpoints. Check route dispatch and auth patterns before implementation. Use prepared statements, server-derived identity, D1 batch/transactions where appropriate, unique idempotency keys, and tests.

## 7. Data model added in migration 0003

`campaigns`, `campaign_participants`, `product_events`, and `fraud_flags` are foundation tables only. No API or UI is connected yet. Event payloads must not contain secrets, full Telegram `initData`, private keys, seed phrases, or unnecessary personal data. Apply retention limits before production use.

## 8. Definition of done

A feature is complete only when:
- API authorization and validation are server-side.
- Database constraints and idempotency prevent duplicate rewards.
- UI has loading, empty, error and success states.
- Unit/integration tests cover normal and abusive cases.
- Type checks and frontend build pass.
- Feature status and session notes are updated with actual command results.
- No demo data is presented as live data.

## 9. Instructions to the next AI

Continue from the current repository; do not regenerate it from scratch. First inspect the whole repository and this roadmap. Implement **Milestone A's remaining API/tests**, then Referral 2.0. Do not start staking, token deployment, trading, or yield promises before the launch gates above are met. After every coherent change, run the Worker tests and TypeScript check, attempt the frontend build when dependencies are available, fix failures, and update `FEATURE_STATUS.md`, `IMPLEMENTATION_PLAN.md`, `DECISIONS.md`, and a dated session log. Clearly report anything not tested.


## Implementation update — 2026-12-24
- Referral funnel endpoint now returns share actions, registered referrals, verified referrals (one distinct UTC day with a server-ledger egg), and active referrals (three distinct UTC days).
- The endpoint is authenticated and aggregate-only; it does not reveal invitee identities.
- These activity thresholds are engagement criteria, not proof of one-human-one-account. No automated fake-account classifier is claimed.
- Friends-screen funnel visualization remains pending.


## Owner-approved direction — global ecosystem + governed economy
The owner selected a global ecosystem, community-governed future economy, and incremental delivery of all feature families. The first code increment is a consultative off-chain governance MVP, not a token DAO. See `DECISIONS.md` and `FEATURE_STATUS.md`.

Governance progression (proposed, not yet approved as final token rules):
1. Early community consultation: authenticated Telegram account, one vote per proposal; proposal discussion and admin-reviewed vote opening.
2. Mature community process: public proposal templates, moderation, transparent voting windows, published results, delegate disclosures and concentration monitoring.
3. Token governance only after real XKM contract and tokenomics are approved: define snapshot/anti-borrowed-vote controls, delegation, proposal thresholds, quorum based on observed participation, binding scope, timelock and narrow emergency powers.
4. Treasury transfers and protocol upgrades require stronger review, staged execution, public audit trail and independent security review.

Never describe the current DAO tab as token-weighted, fully decentralized, Sybil-resistant or able to execute financial actions. Telegram account uniqueness is not human uniqueness.
