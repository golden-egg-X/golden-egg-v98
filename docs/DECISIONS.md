# Technical decisions log

## 2026-12-24 — Preserve the starter and harden the first reward boundary
- Keep the existing React/Vite frontend and FastAPI backend; do not replace the repository with a disconnected rewrite.
- Keep GOLD and XP virtual-only. Keep XKM and TON integration disabled until a real contract is deployed, verified and reviewed.
- The API is the sole authority for egg rewards. The frontend must never invent a reward when the API is unavailable.
- Add a one-per-UTC-day guard to the demo egg endpoint. This is explicitly process-local and is not a substitute for a persistent per-user database constraint.
- Keep demo identity and in-memory state clearly documented; Telegram authentication and PostgreSQL are required before production use.

## 2026-12-24 — Per-user accounts on the Worker
- D1 is the live datastore; FastAPI/PostgreSQL are kept but unused.
- Balances are SUM of an append-only ledger. Unique idempotency keys prevent double rewards. Revisit with cached balances if the ledger grows large.
- "Referral active for N days" means the invitee opened eggs on N distinct days (not necessarily consecutive). Confirm with the owner.

## Egg categories
- One egg per UTC day, any unlocked category. Silver: level 3. Gold: 7 egg days. Items at 1, 3, 7 openings of a category. No randomness. Numbers are placeholders for the owner to confirm.


## 2026-12-24 — Owner selects global ecosystem + governed direction
- Product direction: global ecosystem; implement all feature families incrementally, preserving the current Cloudflare Workers + D1 + React/Vite architecture.
- Token-economy direction: governed by the community in a future mature phase. This is a product direction, not approval to mint, sell, allocate, promise returns on, or launch XKM.
- Early governance MVP is deliberately off-chain and consultative: one authenticated Telegram account gets one vote per proposal; proposals enter discussion and require an allow-listed admin to open a seven-day vote.
- This is not proof of one-human-one-account, not token-weighted voting, not a binding DAO, and cannot execute treasury transfers, tokenomics changes, contract upgrades or any financial action.
- Any future token-weighted/on-chain governance requires approved tokenomics, a real verified token contract, anti-capture design, delegation/snapshot rules, quorum/threshold calibration, timelock, narrowly scoped emergency powers, independent audit and jurisdiction-specific legal review.


## 2026-12-24 — Global ecosystem blueprint
- Owner confirmed global ecosystem direction, future community-governed economy, and incremental consideration of all proposed feature families.
- Work must be staged; this is not a requirement to implement every proposal immediately. The first next implementation is Referral 2.0 Friends UI and abuse/privacy tests, followed by clan leaderboard and server-authoritative team missions.
- Golden Genesis starts as cosmetic/progression identity, not a promise of collectible financial value. Academy is educational. Wallet work begins read-only only after consent, nonce verification and review. Marketplace and independent chain are research/long-term items.
- No token mint, sale, allocation, staking yield, treasury action, financial reward or binding DAO is authorized by this product-direction decision.
- See `GLOBAL_ECOSYSTEM_BLUEPRINT.md` for detailed staged scope and acceptance boundaries.
