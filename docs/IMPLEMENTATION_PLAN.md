# Implementation plan

## Stage 0 — Repository audit and safe demo baseline
- [x] Inspect starter files and product specification.
- [x] Record architecture, decisions and feature status.
- [x] Make egg reward server-authoritative in demo mode.
- [x] Remove client-side reward fallback when the API is unavailable.
- [x] Add a one-per-UTC-day demo egg guard.
- [x] Add automated backend tests and frontend build verification.

## Stage 1 — Telegram identity and persistence
- [x] Verify Telegram WebApp `initData` signature and freshness on the backend.
- [ ] Add PostgreSQL connection, migrations and repository layer.
- [x] Replace shared in-memory demo profile with per-user database records.
- [x] Add atomic ledger entries and idempotency keys.

## Stage 2 — Core gameplay
- [x] Implement level/rank rules and server-side XP progression.
- [ ] Implement configurable tasks and validated task completion.
- [ ] Implement egg categories and unlock requirements.
- [x] Add server-verified achievements with idempotent rewards.
- [ ] Build achievements UI and persistent collection inventory.

## Stage 3 — Community
- [x] Implement verified Telegram deep-link referrals and anti-abuse checks.
- [x] Implement global, weekly, monthly and referral leaderboards.
- [ ] Implement clans and team missions.

## Stage 4 — Operations
- [x] Add server-side admin allow-list, aggregate growth metrics API, fraud review endpoints and audit logs.
- [ ] Build protected admin dashboard, roles, 2FA and operator access hardening.
- [ ] Add moderation, fraud events, announcements and support tools.
- [ ] Add privacy-conscious analytics.

## Stage 5 — TON ecosystem (disabled until reviewed)
- [ ] Add TON Connect wallet connection.
- [ ] Read and verify Jetton metadata/balances using a trusted source.
- [ ] Complete testnet and independent contract/security review.
- [ ] Publish approved token allocation and capped campaign rules.

## Stage 6 — Release readiness
- [ ] Add localization (Uzbek, English, Russian), accessibility and UX polish.
- [ ] Add automated tests, rate limits, monitoring, backups and deployment docs.
- [ ] Complete legal/privacy review and production security assessment.

A checkbox is only marked complete when the corresponding work exists. Testing status is tracked separately in `FEATURE_STATUS.md`.


## Crypto + viral growth continuation
Read `CRYPTO_VIRAL_ROADMAP.md` before starting this work. Preserve Cloudflare Workers + D1 as the active path. Next tasks:
1. Apply and test D1 migration `0003_growth_foundation.sql` locally.
2. Implement campaign list/detail and authenticated join endpoints with status/time checks and idempotency.
3. Add allow-listed, rate-limited product event ingestion; keep event payloads small and privacy-conscious.
4. Add admin-only aggregate growth metrics and audit access.
5. Implement Referral 2.0 using existing signed Telegram referral attribution; no multi-level recruitment rewards.
6. Add frontend screens only after API contracts and tests are stable.
7. Defer TON Connect, token contract, staking and marketplace until their roadmap launch gates are satisfied.


## Admin operations continuation
- Added migration `0004_admin_operations.sql` for append-only admin audit logs.
- Added `ADMIN_TELEGRAM_IDS` allow-list; admin identity cannot be self-assigned by an app user.
- Added `GET /api/admin/metrics?days=7|30|90`, `GET /api/admin/fraud`, and `POST /api/admin/fraud/update`.
- Metrics are aggregate-only. Fraud queue omits account identifiers and private details. Every metrics/queue view and flag update is audited.
- Scheduled/automatic fraud detection is not implemented. An admin-triggered rule scan (`POST /api/admin/fraud/scan`) creates review-only flags; its thresholds are unvalidated.


## Referral 2.0 funnel API continuation
- [x] Add indexed ledger query support for distinct-day activation.
- [x] Add authenticated aggregate referral funnel endpoint.
- [x] Define verified as at least one distinct UTC egg day and active as at least three distinct UTC egg days.
- [x] Return aggregate-only metrics and share-action count; never return invitee identities.
- [x] Add tests for new, verified, active, and privacy cases.
- [ ] Integrate funnel cards into Friends screen.
- [ ] Add conservative abuse signals and a manual review workflow; do not claim current activity criteria identify unique humans.


## V4 continuation — authoritative remaining-work checklist
Before adding more features, follow `docs/NEXT_AI_HANDOFF.md`.
Immediate order:
1. Verify frontend install/build, all migrations, Worker tests/typecheck and local Wrangler+D1 integration.
2. Finish Friends-screen Referral 2.0 funnel UI and abuse-focused tests.
3. Harden admin access with RBAC (if needed), Cloudflare Access/2FA, and implement real conservative fraud signals.
4. Build clans/team missions, campaign progress/rewards, achievements UI and Season Pass under approved rules.
5. Finish Telegram bot webhook, edge rate limits, backups, monitoring and privacy/legal requirements.
6. Complete localization and release QA.
7. Treat TON/XKM as blocked until explicit owner approval and legal/security launch gates pass.


## V11 continuation — clan audit consistency
- [x] Execute clan join/leave/kick membership changes and matching audit writes in D1 batches.
- [x] Make join audit insertion conditional on the immediately preceding membership INSERT succeeding (`changes() > 0`).
- [ ] Verify batch semantics and `changes()` behavior against real Cloudflare D1 using Wrangler before production.
- [ ] Add clan leaderboard and server-authoritative team missions after owner approval of clan defaults.


## Global ecosystem + governed economy direction (owner-approved 2026-12-24)
- [x] Add early consultative community governance schema/API and DAO tab.
- [x] Add one Telegram account / one vote per proposal, proposal discussion state, seven-day voting window and admin open/close audit.
- [x] Add admin Profile UI for proposal moderation and opening/closing votes (build still needs verification).
- [ ] Add proposal comments/discussion moderation, notification opt-in and anti-spam tooling.
- [ ] Measure account/vote concentration and add Sybil resistance without collecting excessive personal data.
- [ ] Specify binding governance scope, token-holder eligibility, snapshots/delegation, quorum, proposal thresholds and timelock only after real token design and legal/security review.
- [ ] Add independent smart-contract audit before any on-chain Governor or treasury execution.


## Global ecosystem staged plan — owner-approved 2026-12-24
- [x] Record global ecosystem direction and future community-governed economy decision.
- [x] Create `GLOBAL_ECOSYSTEM_BLUEPRINT.md` with product pillars, boundaries, staged delivery and next-AI execution contract.
- [ ] Stage 0: frontend install/build, fresh local Wrangler D1 migrations 0001–0008, integration smoke tests, and documentation reconciliation.
- [ ] Stage 1: Referral 2.0 Friends UI, privacy-safe shareable identity, clan leaderboard and server-authoritative team missions.
- [ ] Stage 2: Genesis cosmetic progression, achievements UI, opt-in notifications and Academy learning missions.
- [ ] Stage 3: tokenomics discussion only, then optional read-only wallet connection after legal/privacy/security review.
- [ ] Stage 4: assess marketplace, developer integrations and any independent-chain case; binding DAO remains gated.
