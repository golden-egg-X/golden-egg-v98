# Feature status

Statuses: `NOT STARTED`, `IN PROGRESS`, `IMPLEMENTED`, `TESTED`. `TESTED` means a relevant test/check was actually run successfully.

| Requirement | Status | Notes |
|---|---|---|
| Premium black/gold React UI shell | IMPLEMENTED | Starter UI exists; polish/accessibility remain. |
| Five primary navigation tabs | IMPLEMENTED | Home, Tasks, Friends, Ranking, Profile. |
| Demo profile endpoint | TESTED | Replaced by per-user profile (Worker). |
| Fixed virtual egg reward | TESTED | Server-authoritative, one per user per UTC day. |
| Client-side reward fallback removed | IMPLEMENTED | API failure no longer grants GOLD/XP. |
| Telegram WebApp authentication | TESTED | HMAC initData check with 24h freshness; not yet tried with a real bot. |
| PostgreSQL persistence/repositories | NOT STARTED | Worker uses D1 instead; see DECISIONS. |
| Atomic ledger/idempotency | TESTED | Append-only D1 ledger with unique keys; tested on SQLite, not on live D1. |
| Daily tasks | TESTED | Login, egg, academy quiz. Not admin-configurable yet. |
| Referral tracking/verification | TESTED | Signed start_param; no fake-account detection. |
| Leaderboards | TESTED | Global, weekly, monthly, referral. No clan board. |
| Egg categories/collections | TESTED | Bronze, silver, gold on the Worker; UI not built/run. Legendary (seasonal) not started. |
| Achievements | IMPLEMENTED | Server-derived progress and idempotent GOLD/XP claims; UI not integrated yet. |
| Clans/season pass | NOT STARTED | Not implemented. |
| TON Connect/Jetton balance | NOT STARTED | No contract address or wallet integration. |
| Marketplace/VIP | NOT STARTED | Not implemented; payment disabled. |
| Clans MVP | IMPLEMENTED (not live-tested) | Migration `0006_clans.sql`; `GET /api/clan`, `POST /api/clan/{create,join,leave,kick}`; Friends-tab UI. Defaults are PROPOSED pending owner approval: one clan per user, 20-member cap, owner must remove members before leaving, no ownership transfer. Member references are membership keys, never Telegram IDs. Owner-only audit trail (`GET /api/clan/audit`, migration `0007_clan_audit.sql`, last 50 events, names only). Join/leave/kick membership changes and audit writes now share D1 batches. No leaderboard or missions yet. |
| Admin dashboard/RBAC/2FA | IN PROGRESS | Admin dashboard UI consumes the protected metrics, fraud-review and fraud-scan APIs; 2FA/Cloudflare Access still required. |
| Analytics/fraud monitoring | IN PROGRESS | Aggregate metrics and a conservative rule-based scan (`POST /api/admin/fraud/scan`) that creates review-only flags. Thresholds unvalidated; no automatic penalties. |
| Telegram bot | NOT STARTED | README only. |
| Automated test suite | TESTED | tests/worker.test.ts, 10 tests; all pass on Node 22 SQLite stand-in. |
| Production deployment/security review | NOT STARTED | Not production-ready. |

## Verification record (per-user stage)
- PASS: 11 Worker tests on a node:sqlite stand-in for D1 (including auth, daily rewards, tasks, referrals, privacy, egg unlocks, achievements, health and config).
- NOT RUN: frontend dependency installation and Vite production build (installation timed out in this environment), `wrangler dev`, live Telegram or live D1.
- NOT RUN: a production Cloudflare deployment; a real D1 database ID and Telegram bot token are required.


## Crypto + viral growth foundation (2026-12-24)
| Requirement | Status | Notes |
|---|---|---|
| Crypto + viral product direction documented | IMPLEMENTED | See `CRYPTO_VIRAL_ROADMAP.md`; planning, not a launch promise. |
| D1 campaign/event/fraud foundation migration | IMPLEMENTED | `cloudflare/migrations/0003_growth_foundation.sql`; schema only, no API/UI. |
| Campaign API | TESTED | Authenticated list/detail/join endpoints; join is idempotent and checks active dates. |
| Referral 2.0 funnel and share UI | NOT STARTED | Existing signed single-level referral attribution remains the baseline. |
| Growth event ingestion | TESTED | Authenticated event endpoint with event/key allow-lists, payload cap and basic per-user write guard. Aggregate admin views remain not started. |
| Campaign home UI | IMPLEMENTED | Home screen loads active campaigns and supports idempotent join; frontend production build not yet verified. |
| Referral share UX | IMPLEMENTED | Native share-sheet when supported, clipboard fallback, and privacy-safe share event tracking. |
| TON Connect wallet verification | NOT STARTED | No wallet integration or verified XKM Jetton exists. |
| XKM tokenomics approval | NOT STARTED | 500M supply/allocation in older master prompt is a proposal only; owner/legal/economic approval required. |
| Consultative off-chain governance MVP | IMPLEMENTED / WORKER TESTED | DAO tab, proposals, one Telegram account per proposal vote, admin open/close and audit; not token-weighted or binding. Frontend build and live D1 still unverified. |
| On-chain/token-weighted governance | NOT STARTED | Blocked on approved tokenomics, verified XKM contract, anti-capture design, legal review and independent audit. |
| Staking / marketplace payments | NOT STARTED | No real-money or yield features; requires separate utility, legal, economic and security approval. |

Migration 0003 is a database foundation only. Do not describe campaigns, fraud detection, analytics, or wallet integration as working features until API/UI/tests are implemented.


## Campaign API continuation (2026-12-24)
- `GET /api/campaigns`: lists currently active campaigns and the caller's participation state.
- `GET /api/campaigns/detail?id=<id>`: returns one active campaign.
- `POST /api/campaigns/join` with `{ id }`: joins once; repeat calls return the existing state without duplicate participation.
- `POST /api/events` with `{ event, source?, properties? }`: accepts only the migration allow-list, limits property JSON to 1500 characters, and applies a basic per-user 60-events/minute guard.
- Campaign join emits `campaign_joined` automatically. No campaign reward is granted by joining; reward budget is metadata only.
- Verification: 13/13 Worker tests PASS; Worker TypeScript check PASS. Frontend build and live Cloudflare validation remain NOT RUN.

- Campaign UI added to the Home screen. It displays active campaign cards and join state; the existing five-tab navigation is preserved.
- Event properties now use a strict key allow-list (`screen`, `campaign_id`, `mission_id`, `wallet_provider`, `result`) and do not persist unknown fields such as wallet addresses.
- Campaign views and referral-link share actions emit allow-listed product events; no raw referral message or wallet address is stored.


## Admin operations continuation (2026-12-24)
| Requirement | Status | Notes |
|---|---|---|
| Admin identity allow-list | TESTED | `ADMIN_TELEGRAM_IDS` Worker setting; Telegram IDs only; no client-editable role. |
| Aggregate growth metrics API | TESTED | 7/30/90-day event, user, campaign, referral-retention and fraud-queue aggregates. |
| Fraud review queue API | TESTED | Lists open/reviewing flags without exposing user IDs or private details JSON. |
| Fraud flag status workflow | TESTED | Admin can move flags to reviewing/resolved/dismissed; invalid transitions rejected. |
| Admin audit log | TESTED | Metrics/queue access and fraud status changes append actor/action/target metadata. |
| Admin dashboard UI / 2FA | NOT STARTED | API protection only; no browser admin panel. Cloudflare Access/stronger operator auth still required before production. |

Verification: Worker tests 14/14 PASS; Worker TypeScript check PASS; migration 0004 applied by the SQLite test harness. Live D1/Cloudflare verification NOT RUN. Fraud flags can now be created by the admin-triggered rule scan (`/api/admin/fraud/scan`, idempotent, review-only); there is no scheduled or automatic punishment.


## Admin dashboard continuation (2026-12-24)
- Added a Profile-page admin section that attempts to load the protected admin metrics endpoint. The server-side `ADMIN_TELEGRAM_IDS` allow-list remains the authority; no client-side role switch exists.
- Added 7/30/90-day metric selection, aggregate user/referral cards, event counts and campaign participation summaries.
- Added fraud queue review actions (`reviewing`, `resolved`, `dismissed`) through the existing audited API.
- The queue response omits Telegram user IDs and private details.
- Verification: Worker test suite 14/14 PASS. Frontend dependency installation timed out; Vite production build and live Telegram/Cloudflare checks NOT RUN.
- Security note: before production, place the admin route behind Cloudflare Access or equivalent operator authentication and add 2FA; Telegram ID allow-list alone is not a complete operator security program.


## Referral 2.0 funnel API continuation (2026-12-24)
| Requirement | Status | Notes |
|---|---|---|
| Referral funnel aggregate API | TESTED | `GET /api/referrals/funnel`; counts registered, verified (1 distinct UTC egg day), and active (3 distinct UTC egg days). |
| Referral share telemetry count | TESTED | Counts allow-listed `referral_link_shared` events; it is a share-action count, not unique link clicks. |
| Invitee privacy | TESTED | API returns aggregate counts only; no Telegram IDs, usernames, or individual invitee records. |
| Referral 2.0 frontend funnel UI | NOT STARTED | API is ready; Friends screen has not yet been wired to this endpoint. |
| Multi-account / automation detection | NOT STARTED | Funnel criteria are activity-based, not proof of unique humans. Manual review and conservative signals remain required. |

Verification: Worker tests 15/15 PASS using Node 22 SQLite D1 stand-in; Worker TypeScript check PASS; migration 0005 applied by test harness. Frontend build and live D1/Cloudflare validation NOT RUN.


## V4 handoff audit (2026-12-24) — remaining work explicitly tracked
The complete continuation checklist is `docs/NEXT_AI_HANDOFF.md`. Important outstanding items:
- Referral 2.0 funnel API exists; Friends-screen funnel UI and abuse-focused tests remain pending.
- Admin API and a Profile admin section exist; full RBAC and Cloudflare Access/2FA remain pending. Rule-based fraud signals run only when an admin triggers the scan; scheduled detection is not implemented.
- Frontend production build, Wrangler local integration, remote D1 migration and production deploy are not verified.
- Clans, team missions, Season Pass, real Telegram bot webhook, edge rate limiting, backup/restore, monitoring and privacy/legal review remain pending.
- TON Connect, Jetton verification and approved tokenomics are not implemented and remain blocked by owner/legal/security launch gates.


## V11 verification update (2026-12-24)
- Worker tests: **21/21 PASS** using Node 22.16.0 `node:sqlite` as a D1 stand-in. This is not real Cloudflare D1 validation.
- Worker TypeScript: **PASS** with TypeScript 5.8.3 using `--lib ES2022,DOM,DOM.Iterable --allowImportingTsExtensions`.
- An initial narrower TypeScript invocation failed because it omitted `DOM.Iterable` and `allowImportingTsExtensions`; rerunning with the Worker-compatible flags passed. No source defect was indicated by the initial command.
- Frontend build: **NOT RUN**; `frontend/node_modules` is absent and no dependency installation was completed.
- Wrangler local D1, live Telegram, Cloudflare deployment, and production security checks: **NOT RUN**.


## Community governance MVP — 2026-12-24
| Requirement | Status | Notes |
|---|---|---|
| Governance proposal schema | TESTED | Migration `0008_governance.sql`; discussion/voting/closed/cancelled states and unique per-user vote. |
| Proposal submission API | TESTED | Authenticated; title/description/category validation; atomic one-proposal-per-account-per-24h insert guard. |
| Proposal list and aggregate tally API | TESTED | Public to authenticated users; display names only; no Telegram IDs. |
| One Telegram account / one vote | TESTED | Unique `(proposal_id,user_id)`; for/against/abstain; not proof of one human per account. |
| Admin opening/closing of voting | TESTED | `ADMIN_TELEGRAM_IDS` allow-list; opens a seven-day vote; state update and audit write share one D1 batch. |
| Governance UI | IMPLEMENTED | DAO tab supports proposal submission/voting; admin Profile panel can open/close votes. Frontend build not verified because dependency installation timed out. |
| Token-weighted / on-chain binding governance | NOT STARTED | Explicitly deferred; no XKM contract, token voting, treasury execution or protocol upgrade authority. |

Verification: Worker suite 22/22 PASS on Node 22 SQLite D1 stand-in, including governance lifecycle and duplicate-vote checks. Frontend `npm install` timed out; Vite build/TypeScript UI check NOT RUN. Wrangler/D1 live migration and production deployment NOT RUN.


## Global ecosystem direction — owner-approved 2026-12-24
- Product direction: global ecosystem; all feature families are to be considered, but delivered incrementally rather than all at once.
- Economy direction: future community-governed model. This is not token launch, sale, supply or treasury approval.
- Blueprint: `docs/GLOBAL_ECOSYSTEM_BLUEPRINT.md`.
- Current first next step: finish Referral 2.0 Friends UI and abuse/privacy tests; then clan leaderboard and server-authoritative team missions.
- No new Genesis, Academy, Wallet, Marketplace, Open API or Chain module is claimed implemented by this planning increment.


## V33 — yangi tajribalar holati (2026-12-26)
| Feature | Holat | Keyingi ish |
|---|---|---|
| Star Trail | SPEC-ONLY | Server kunlik progress kontrakti + 3 qadam UI |
| Echo Hunt | SERVER-BACKED | Kunlik signal serverda, bir marta topiladi, lore serverdan, mukofotsiz (V90) |
| Combo Constellation | VISUAL SPEC | Mavjud combo state bilan faqat kosmetik bog‘lash |
| Realm Rift | SPEC-ONLY | 5 realm preview va server unlock holati |
| Clan Starfall | BACKEND-REQUIRED | Clan event API, audit va abuse test |
| Egg Memory | SPEC-ONLY | Server inventar API bilan galereya |

V33 CSS classlari mavjudligi feature to‘liq ishlaydi degani emas. Build/test hali alohida bajarilishi kerak.


## V34 — vizual implementatsiya holati (2026-12-26)
| Feature | V34 holati | Chegara / keyingi ish |
|---|---|---|
| Echo Hunt | VISUAL-ONLY | Signal va lore preview; daily discovery server API yo‘q |
| Combo Constellation | VISUAL-ONLY | Mavjud combo state bilan yulduz chizmasi; mukofot yo‘q |
| Star Trail | VISUAL-ONLY | 3 qadam UI preview; server progress yo‘q |
| Realm Rift | VISUAL-ONLY | 5 realm kartasi; tanlash lokal, unlock yo‘q |
| Egg Memory | VISUAL-ONLY | 6 itemli preview galereya; server inventory emas |
| Clan Starfall | VISUAL-ONLY | Dekorativ yulduz yomg‘iri; faqat clan nomi/member count mavjud API dan |
| Frontend build | NOT VERIFIED | npm install timeout; dependency o‘rnatib qayta tekshirish kerak |

V34 da Worker, API, DB migration va GOLD/XP mukofot mantig‘i o‘zgartirilmadi.

## V35 — tartib va navigatsiya auditi (2026-12-26)
| Feature | Joylashuv | V35 holati |
|---|---|---|
| Tuxum tap + combo | Bosh sahifa | Vizual mavjud |
| Combo Constellation | Bosh sahifa | Vizual mavjud |
| Echo Hunt | Bosh sahifa | Preview; server daily discovery yo‘q |
| Star Trail | Vazifalar | Preview; server progress yo‘q |
| Realm Rift | Vazifalar | 5 olam preview; unlock serverga ulanmagan |
| Egg Memory | Vazifalar | Galereya preview; real inventory emas |
| Clan Starfall | Do‘stlar/Klan | Dekorativ preview; clan contribution event yo‘q |
| Seasonal Adventure | Vazifalar | Kontent preview; server event/mukofot yo‘q |

V35 da yangi backend endpoint, DB migration yoki iqtisodiy qoida qo‘shilmadi. Batafsil tartib: `docs/V35_READ_FIRST_UZ.md`.

## V38.3 (frontend)
PREVIEW: Egg Core Aura, Cosmic Weather, Relic Forge, Rift Run, Meteor Catch, Constellation Story, Golden Reveal, Star Mail, Orbital Streak, Grand Discovery. Serverga ulanmagan. Motion Full/Low/Off V38.4 da qo‘shildi.

## V38.1 (frontend)
- LIVE (server): tuxum ochish. Golden Reveal faqat server javobini ko‘rsatadi — animatsiya o‘zi mukofot bermaydi.
- PREVIEW: Meteor Catch (mahalliy mashq, GOLD/XP yo‘q, serverga ulanmagan).
- PREVIEW: Keyingi missiya kartasi (mahalliy holat, mukofot yo‘q).
- COMING SOON: Server tasdiqlangan missiya mukofotlari, Star Trail progress va boshqa server bosqichlari.

## V38.2 — V38 elementlarining haqiqiy holati
- LIVE (server): tuxum ochish; Golden Reveal natijasi server javobidan.
- PREVIEW (frontend, mukofotsiz): Egg Core Aura, Combo Constellation, Golden Reveal animatsiyasi, Meteor Catch, Rift Run, Keyingi missiya, Cosmic Weather bezagi, Constellation/Echo lore, Egg Memory vitrinasi, Clan Starfall dekoratsiyasi.
- COMING SOON (server kerak): Relic Forge (birlashtirish), Star Mail (ichki inbox, backend event kerak), Orbital Streak (server sanasi kerak; client soatiga ishonilmaydi), Grand Discovery (server tasdiqlangan yangi olam).
- Motion Full/Low/Off va prefers-reduced-motion: ishlaydi.
