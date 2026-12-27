# Golden Egg XKM — Global Ecosystem Blueprint

**Owner-approved direction:** Global ecosystem  
**Economy direction:** Community-governed in a future mature phase  
**Delivery rule:** Build incrementally; do not attempt every idea at once.  
**Baseline:** V13 repository, 2026-12-24

This document captures the product direction and gives the next AI a concrete, safe starting point. It is a roadmap, not a claim that every listed module exists.

## 1. Product north star

Build a durable global community product that users return to because it is useful, social, creative and fair—not because they are promised token price appreciation or pressured to recruit others.

The product should develop a reinforcing but healthy loop:

1. A person discovers Golden Egg through a share, community, creator or partner.
2. They get immediate value from their own profile, egg progression, learning or missions.
3. They find a clan or community activity that gives them a reason to return.
4. They can share achievements or invite friends without exposing private data.
5. New members join because the product itself is useful.
6. Aggregate metrics help the team improve onboarding and retention.

Do not make core access, rewards already earned, or future financial rights conditional on inviting people. Do not add multi-level/downline referral rewards, paid recruitment, spam loops, fake scarcity or guaranteed-return language.

## 2. Product pillars and implementation status

| Pillar | Intended outcome | Current status | Next sensible increment |
|---|---|---|---|
| Golden Identity | User profile, privacy settings, shareable identity | Partial profile exists | Public share card with explicit privacy controls |
| Golden Growth | Ethical referral, creator sharing, campaigns, retention analytics | Referral attribution, funnel API, campaigns and event foundation exist | Friends funnel UI + abuse tests |
| Golden Community | Clans, missions, seasons and competitions | Clan MVP and audit exist | Server-authoritative clan leaderboard and team missions |
| Golden Genesis | Personal collectible/progression identity | Not implemented as a distinct module | Define non-financial collectible data model and UX prototype |
| Golden Academy | Crypto/blockchain learning and safety | Not implemented | Small educational missions; no investment promises |
| Golden Wallet | Optional wallet connection and verified assets | Not implemented | Read-only TON Connect design only after privacy/threat review |
| Golden Market | Useful digital goods/services | Not implemented | Research utility and moderation requirements; no payment flow yet |
| Golden Governance | Transparent community input and, much later, bounded protocol governance | Consultative off-chain MVP exists | Improve moderation, abuse resistance and audit visibility |
| Golden Open Ecosystem | Developer APIs and partner integrations | Not implemented | Document stable public API boundaries after core API hardening |
| Golden Chain | Independent chain/validator infrastructure | Long-term research only | Do not build until scale, security and economic case justify it |

## 3. Governance and economy principles

The owner's "governed" choice means the future economy should have meaningful community oversight. It does **not** authorize token issuance, sale, allocation, yield, treasury movement or a binding DAO today.

Current governance is an off-chain consultation MVP:
- One authenticated Telegram account can cast one vote per proposal.
- This does not prove one-human-one-account and is not Sybil-resistant.
- Votes are not token-weighted or binding.
- No treasury, minting, tokenomics, contract-upgrade or financial execution is connected.

Before any binding governance, the project must define and review:
- what decisions are in scope and what remains reserved to security/emergency operators;
- token utility, supply, distribution, vesting and treasury policy;
- token-holder eligibility and balance snapshot rules;
- delegation, vote concentration and borrowed-vote/capture protections;
- quorum and proposal thresholds calibrated from observed participation;
- voting period, timelock, cancellation and emergency procedures;
- public auditability, key custody, recovery and independent contract audit;
- jurisdiction-specific legal, tax and privacy requirements.

GOLD and XP remain virtual game/progression units. They must not silently convert to XKM. Never fabricate a token contract, balance, transaction, listing, liquidity or burn. No deposits, withdrawals, swaps, staking yield or marketplace payments until separately approved and audited.

## 4. Recommended staged delivery

### Stage 0 — Verify and stabilize (first)
- Complete frontend dependency installation/build in a stable environment.
- Apply migrations 0001–0008 to fresh local D1 using Wrangler and test key routes.
- Reconcile documentation and remove stale status contradictions.
- Add governance abuse tests: concurrent duplicate votes, closed/expired vote, unauthorized admin, proposal spam and privacy leakage.

### Stage 1 — Viral and community foundations (next product work)
- Finish Referral 2.0 funnel UI using the aggregate API.
- Add shareable profile cards with privacy-safe fields and configured Mini App links only.
- Build clan leaderboard and server-authoritative team missions.
- Add creator/share assets only when the content and attribution are genuine and opt-in.
- Measure activation and D1/D7/D30 retention; optimize for retained people, not raw signups.

### Stage 2 — Retention and identity
- Define Golden Genesis as a cosmetic/progression collection first; no speculative asset value.
- Integrate achievements and collection inventory UI.
- Add opt-in, rate-limited notifications.
- Add Academy learning missions and safety content.

### Stage 3 — Economy transparency and wallet readiness
- Publish a tokenomics discussion document with alternatives and risks; no launch commitment.
- Add read-only wallet connection only after provider selection, consent, nonce-based ownership verification and privacy review.
- Show on-chain data only from independently verified contracts and trusted chain sources.

### Stage 4 — Mature ecosystem
- Evaluate marketplace utility, developer APIs and partner integrations.
- Consider binding governance only after all Section 3 gates.
- Research independent chain infrastructure only if real product usage and a documented technical/economic case justify it.

## 5. Growth metrics and guardrails

Track, preferably in aggregate:
- acquisition source and referral conversion;
- activation definition and time-to-first-value;
- D1/D7/D30 retention, DAU/WAU/MAU;
- mission completion and clan participation;
- invite share actions separately from unique clicks and verified invitees;
- suspected abuse rate and manual-review outcomes;
- reward issuance/cost and concentration by cohort.

Never label share actions as unique clicks or activity thresholds as proof of unique humans. Use privacy minimization, retention limits, opt-in controls and a documented deletion process.

## 6. Next AI execution contract

Start with Stage 0, then implement only the first small Stage 1 increment. Do not implement all pillars in one pass. Preserve Cloudflare Workers + D1 + React/Vite. Inspect source before coding. For each increment:
1. State the exact scope and files to change.
2. Add server-side validation, authorization, D1 constraints and idempotency where relevant.
3. Add tests for normal, concurrent, unauthorized and abusive cases.
4. Run Worker tests and Worker TypeScript check.
5. Run frontend build when dependencies are available; if not, report precisely what was not verified.
6. Update `FEATURE_STATUS.md`, `IMPLEMENTATION_PLAN.md`, `DECISIONS.md`, `NEXT_AI_HANDOFF.md` and the dated session log.
7. Never claim a live D1, Telegram, wallet or production deployment test unless it actually ran.

## 7. Immediate next task

**Recommended next implementation:** Referral 2.0 Friends-screen funnel UI, with careful labels for share actions / registered / verified / active, plus tests for privacy and funnel semantics. After that, implement clan leaderboard and team missions. Do not start token launch or financial features as a shortcut to growth.
