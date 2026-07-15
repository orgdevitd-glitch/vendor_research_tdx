# E2E Performance Results — Navigation Acceptance

Date: 2026-07-15  
Environment: Playwright Chromium, local `npm run dev:e2e` on `127.0.0.1:5199`, mock pipeline (`MOCK_RESEARCH_API=true`, `E2E_TEST_MODE=true`).

## Method

Performance was assessed during the final green E2E run (`99 passed / 2 skipped`) and targeted happy-path timings. Mock pipeline includes a controlled **6s delay** at pipeline start in E2E mode so Processing UI remains observable without multi-minute waits.

## Observed timings (representative)

| Action | Approx. duration | Notes |
| ------ | ---------------- | ----- |
| Login → Home | ~1.1–1.5s | Stable across desktop/mobile |
| Home → Form (vendor) | ~0.3–0.5s | Route transition + form mount |
| Form step → step | ~0.2–0.4s per step | URL query update, no full remount |
| Submit → `/status` | ~0.2–0.5s | Immediate client navigation after API |
| Processing visible window | ≥6s | E2E pipeline delay before mock completion |
| Processing → Result | ~1–3s after mock stages | Auto redirect via status guard |
| ProcessMapSheet open | ~0.2s | Escape close reliable |
| MethodologySheet open | ~0.2s | No animation blocking under reduced motion |

## Findings

### Long tasks / jank sources (dev build)

1. **Duplicate route outlet during AnimatePresence exit** — caused double form DOM and broken draft saves. Fixed by caching outlet snapshots in `RouteTransition` (`mode: wait`).
2. **Draft save loop** — `setDraftMeta` inside save effect caused `Maximum update depth exceeded`. Fixed by persisting to sessionStorage without redundant state updates.
3. **Mobile horizontal overflow (~14px)** — sticky action bar negative margins; mitigated with `overflow-x-clip` on shell/grid.
4. **Mock pipeline completes before UI interaction** — without E2E delay, status redirects to result in <2s; 6s delay added for Processing/activity-feed tests.

### Layout shifts

- No significant CLS observed on form step transitions after route-transition fix.
- Header/breadcrumb updates are synchronous with step query changes.
- Processing activity feed appends items without scroll jumps (verified in E2E: scroll delta <120px during polling).

### Render churn

- Form wizard re-renders on `form.watch()` — expected; no infinite loop after draft fix.
- Route transitions no longer mount duplicate wizards.

### Dropped frames

- Not instrumented with DevTools Performance panel in this pass; Playwright video review showed no white flashes or stuck overlays after fixes.

## Recommendations (non-blocking)

- Consider production build E2E smoke on CI for closer perf parity.
- Code-split client bundle (>500 kB) — existing Vite warning; out of navigation scope.

## Artifacts

- Full E2E: `npm run test:e2e` — **99 passed**, 2 skipped (desktop-only mobile menu case)
- Acceptance video: `docs/visual-review/vendor-scope-navigation-acceptance.webm`
- Screenshots: `docs/visual-review/navigation/`
