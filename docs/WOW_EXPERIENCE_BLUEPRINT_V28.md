# GOLDEN EGG — V28 CINEMATIC WOW & GAMEPLAY BLUEPRINT
**For the next AI/developer: implement the ideas below after reviewing the existing code.**
**Current scope:** visual polish, playful missions and comfortable UX. Do not rewrite stable backend or economy systems.

## V28 changes already started in frontend
- Tap feedback: floating `+1`, shock-ring animation and haptic tick.
- Cosmetic milestone announcements at 50, 100, 200, 500, 1,000 taps and every 25 taps.
- Local combo-rhythm counter: rapid taps animate the combo indicator. This is visual only; it does not multiply GOLD, XP, or server rewards.
- Ambient golden/violet light drift, floating arena stars, and reduced-motion support.
- Existing backend calls and reward logic are intentionally unchanged.

## Product direction
Make the experience feel like a polished Telegram mini-game: instantly understandable, rewarding to interact with, fast on low-end phones, and accessible. Borrow broad genre conventions from popular tap/quest games, but use original names, art direction, missions and UI. Do not copy another game's assets, text, layouts, or branding.

## High-impact visual features to build
1. **Impact constellation:** each tap emits a small burst of 4–8 tiny star particles from the egg; vary direction and scale. Pool/reuse particles or use CSS animations; never create an unbounded DOM list.
2. **Golden shockwave:** every 10th tap adds a wider ring and brief screen-edge glow. Respect `prefers-reduced-motion`.
3. **Combo heat:** 3-second decay meter with calm, clear labels (`START`, `FLOW`, `FRENZY`, `LEGEND`). Keep it cosmetic unless the server explicitly defines rewards.
4. **Egg evolution cinematics:** Bronze → Silver → Gold → Crystal → Cosmic visual skins, each with a distinct palette, shell pattern and entrance animation. Unlock display must come from authoritative server data; never infer paid or earned status from localStorage.
5. **Portal reveal:** a short portal-opening animation when the daily egg is opened, followed by the existing egg reveal. Add a skip option and keep it under 1.5 seconds.
6. **Collection shelf:** collectible cosmetic badges with silhouette placeholders, rarity labels and a simple inspect modal. No randomized paid loot or cash-value claims.
7. **Mission map:** a compact 5-node expedition path with clear objectives, progress, claim state and one-line descriptions. Use existing `/api/tasks` and achievement endpoints unless a reviewed migration is necessary.
8. **Daily streak calendar:** show completed days and the next milestone. Use server timestamps and server validation; local date display must not grant rewards.
9. **Boss community event:** shared progress bar, contribution summary and time remaining. All totals and claims must be server-authoritative; avoid competitive pressure or deceptive countdowns.
10. **Clan co-op quest:** one shared goal, member contribution list, and a celebratory completion animation. Use existing clan APIs and permission checks.

## Mission ideas (original concepts)
- **Star Trail:** complete 3 daily tasks to light three stars.
- **Portal Keeper:** open today's egg and visit the collection shelf.
- **Echo Chain:** maintain a short tap rhythm for a cosmetic badge (local preview only until server rules are designed).
- **Explorer's Note:** view the expedition map and learn the next objective.
- **Clan Constellation:** contribute to a shared clan goal.
- **Aurora Weekend:** community event with a shared progress meter and transparent end time.
- **Ancient Shell:** discover a sequence of visual egg skins through legitimate gameplay progression.

## UX upgrades
- Bottom navigation: keep labels, add selected-state indicator and safe-area padding.
- Missions: separate `Available`, `In progress`, and `Completed`; show reward and exact completion requirement before the user starts.
- Loading: use skeletons that match final card dimensions; avoid layout shifts.
- Feedback: use short toast messages, inline retry actions, and clear empty states.
- Accessibility: 44px minimum touch targets, readable contrast, keyboard focus, meaningful `aria-label`s.
- Performance: target 60fps; prefer transform/opacity; avoid layout-triggering animation; lazy-load noncritical screens.
- Add sound only behind a user-controlled toggle, default off. Never autoplay audio.
- Add a settings control for reduced motion and haptics; default to system preference.

## Guardrails / implementation requirements
- Keep GOLD and XP as virtual game points. Do not add real-money wagering, paid chance mechanics, or cash-value claims.
- Never award currency from client-side tap counts, localStorage, animation events, or browser clocks.
- Treat localStorage as presentation/session convenience only, not proof of reward eligibility.
- Validate all missions, claims, streaks, event totals and rewards on the server.
- Do not trust client-supplied scores, timestamps, referral counts or clan contributions.
- Preserve Telegram `initData` authentication and existing API authorization.
- Add migrations only when necessary; include rollback/compatibility notes and tests.
- Add unit tests for combo decay, milestone boundaries, reduced-motion behavior where practical, and server-side mission eligibility.
- Test on narrow Android screens, iOS safe areas, and slow network conditions.

## Recommended implementation order
1. Finish impact constellation and shockwave (frontend only).
2. Build the mission map using existing task/achievement data.
3. Add the egg skin presentation with server-backed unlock status.
4. Add streak UI after confirming the backend's authoritative streak model.
5. Add community boss/clan quests only after API contracts and abuse controls are documented.
6. Run frontend build, backend tests and worker tests; record exact commands and results.

## Acceptance checklist for the next AI
- [ ] No new currency or rewards are granted by frontend-only code.
- [ ] Existing open-egg, tasks, referrals, clan, leaderboard and governance flows still work.
- [ ] Animations remain smooth and honor reduced-motion preference.
- [ ] No layout overflow at 320px width.
- [ ] Every new button has a real action and loading/error state.
- [ ] All server-dependent progress is sourced from validated API responses.
- [ ] Update `CHANGELOG_UZ.md`, `FEATURE_STATUS.md` and this handoff document.
