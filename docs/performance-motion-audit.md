# Performance & Motion Audit (UX Stage 4)

## Проверки

| Область | Метод | Результат |
| ------- | ----- | --------- |
| Route step navigation | Manual + integration tests | No blocking overlays after transition |
| Home AnimatedResearchBeam | Single ResizeObserver + one interval | No per-frame React state except active index |
| Activity feed | Stage-driven list slice(-5) | Updates on poll, not continuous loop |
| ScrollProgress | motion useScroll spring | GPU transform scaleX only |
| BlurReveal | IntersectionObserver once | Disconnect after reveal |
| NumberTicker | rAF single run | Cancelled on unmount |
| Sheets | Portal + AnimatePresence | Overlay removed from DOM on close |
| Build size | vite build | ~280KB gzip JS (no Magic UI package) |

## Избегаем

- `transition: all`
- Multiple ambient loops per screen
- Global Animate.css import
- Large blur filters (BlurReveal max 6px, removed after animate)
- `mode="wait"` on route container

## Reduced motion

All animated components check `useReducedMotion()`:

- Beam → static
- Pulse → hidden
- Ticker → instant
- BlurReveal → fade without blur
- Route → crossfade 120ms
- headShake → disabled (color error only)
- Panels → opacity only

## Рекомендации (P3 backlog)

- Code-split Result/Home heavy sections if bundle grows
- Lazy-load `AnimatedResearchBeam` below fold on mobile

## Before/after

| Metric | Before stage 4 | After |
| ------ | -------------- | ----- |
| Canonical research URLs | 2 ambiguous patterns | 1 scheme + legacy redirect |
| Navigation unit tests | 5 | 17 |
| Home semantic sections | 3 | 7 |
| Flyout panels | 1 | 3 |
