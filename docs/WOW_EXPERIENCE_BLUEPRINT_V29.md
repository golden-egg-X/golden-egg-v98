# GOLDEN EGG V29 — WOW EXPERIENCE / NEXT AI HANDOFF
**Scope:** original animations, game-feel polish, mission ideas and convenient UX. Continue the existing project; do not rebuild it from scratch.

## Already added in V29
- Fixed-size particle constellation around the egg on taps (8 particles; bounded DOM).
- Golden shockwave on each 10th tap.
- Combo indicator now resets after the player pauses, rather than remaining visually active forever.
- Respects `prefers-reduced-motion`; particle and shockwave effects are disabled for reduced-motion users.
- Existing tap, milestone and ambient effects from V27/V28 remain.

## Implement next: signature WOW moments
### 1. Egg awakening sequence
When the server confirms an egg opening, play a skippable 1.2-second reveal: portal ring draws in, runes orbit, shell glows, then the existing reward panel appears. Do not delay access to the app or block navigation.

### 2. Five original egg realms
- Ember Egg: warm ember motes and soft orange glow.
- Aurora Egg: flowing green/blue ribbons.
- Crystal Egg: refractive shards and crisp sparkle.
- Nebula Egg: slow starfield and violet haze.
- Solar Egg: radiant corona and expanding rays.
These are cosmetic skins. Use only server-provided unlock status; no client-side unlock or reward grants.

### 3. Mission constellation map
A 5-stop map that visually connects available missions. Nodes: First Spark, Portal Scout, Daily Explorer, Team Beacon, Star Keeper. Each node shows objective, progress, status and reward before the player starts. Pull progress from the existing tasks/achievements APIs. No fake progress.

### 4. Daily expedition card
One featured daily objective, a clear progress meter, reset time with timezone, and a completed state. Use server response for reset and completion. Avoid streak-loss pressure or misleading timers.

### 5. Community world boss
A cooperative progress bar with total community contribution, personal contribution, event rules, exact end time and reward eligibility. All values and claims must be server-authoritative. No wagering or paid random rewards.

### 6. Collection gallery
A compact grid of discovered egg skins, badges and lore cards. Locked items show a silhouette and a clear unlock requirement, not a misleading teaser. Add inspect modal with keyboard/touch support.

### 7. Feel-good microinteractions
- Button press: tiny scale-down and quick spring return.
- Claim success: short burst of stars and a clear success message.
- Mission complete: node lights up and path draws to next node.
- Level-up: optional full-screen celebration with skip.
- Navigation: subtle selected underline and content fade, never long transitions.

## Mission concepts to design
- **First Spark:** open today's free egg.
- **Portal Scout:** inspect the portal and discover today's featured realm.
- **Star Collector:** complete two existing daily tasks.
- **Team Beacon:** contribute to a clan objective.
- **Aurora Weekend:** join a time-limited community event with transparent rules.
- **Lore Hunter:** discover a new cosmetic egg realm.
- **Constellation Keeper:** complete the daily expedition.

Do not create rewards or mission eligibility solely in the frontend. If new missions need backend support, document API contracts and add tests before connecting UI.

## Convenience and accessibility
- Keep the main tap action prominent and thumb-friendly.
- Keep navigation labels visible; ensure touch targets are at least 44px.
- Show skeleton loading, useful empty states and inline retry.
- Add optional sound toggle (off by default), haptics toggle, and reduced-motion setting.
- Ensure every animation has a reduced-motion alternative.
- Test 320px width, safe-area insets, low-end Android, and slow network.
- Avoid excessive particle counts, canvas loops without cleanup, and layout-shifting animations.

## Non-negotiable integrity rules
- Tap count, combo, localStorage and client clock are never proof of eligibility.
- Never issue GOLD/XP or claims from client-only events.
- Server validates task completion, streaks, campaign joins, clan contribution, event totals and reward claims.
- Keep Telegram initData authentication and existing authorization.
- Keep the economy virtual; no betting, cash-out, or paid chance mechanics.
- Do not copy Notcoin/Hamster Kombat art, branding, exact UI or text. Use broad genre inspiration with original creative work.

## Recommended next AI sequence
1. Read `README.md`, `NEXT_AI_HANDOFF.md`, `docs/ARCHITECTURE.md`, and this document.
2. Inspect current components and existing API contracts.
3. Build egg awakening reveal and realm skins using server-backed state.
4. Build mission constellation from existing task/achievement data.
5. Add community boss only after confirming a server API exists.
6. Run frontend build, backend tests and Cloudflare worker tests; record actual results.
7. Update `CHANGELOG_UZ.md`, `docs/FEATURE_STATUS.md` and handoff files.

## Acceptance checklist
- [ ] No client-side currency or reward grants.
- [ ] No dead buttons or fake mission progress.
- [ ] Reduced-motion preference honored.
- [ ] Animation cleanup prevents timers/particles leaking.
- [ ] Existing API flows continue working.
- [ ] Mobile layout has no horizontal overflow.
- [ ] Build and tests actually run; failures are reported honestly.
