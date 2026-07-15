# Navigation Motion System

## Transition types

| Type | When | Motion |
| ---- | ---- | ------ |
| forward | Deeper navigation | Enter +16px / exit −10px + opacity, 240ms ease-product |
| back | Return | Enter −16px / exit +10px |
| replace | Login redirect, status swap | Opacity crossfade 180ms |
| reveal | Result open | Opacity (stagger handled in result sections) |

App Shell (header, background) stays mounted. Only `Outlet` content transitions.

## Timing tokens

```css
--motion-instant: 100ms;
--motion-fast: 140ms;
--motion-base: 180ms;
--motion-route: 240ms;
--motion-panel: 300ms;
--ease-product: cubic-bezier(0.23, 1, 0.32, 1);
--ease-spatial: cubic-bezier(0.32, 0.72, 0, 1);
```

## Panels

Process map + mobile menu: spring `{ duration: 0.5, bounce: 0.12 }` from trigger/bottom. Escape closes. Focus returns to trigger.

## Navigation progress

2px yellow line under header. Delayed 180ms. Auto-hides ~600ms. No flicker on instant navigations.

## Reduced motion

Route: opacity only. Panels: opacity. No horizontal travel. Score stagger off (existing ScoreBar). Pulse markers static.

## Skills applied

| Skill | Rules | Where |
| ----- | ----- | ----- |
| emil-design-eng | purpose-first motion, ease-out, no transition:all | route-transitions, motion.css |
| apple-design | interruptible panels, calm shell, spatial back | ProcessMapPanel, AppHeader |
| animation-vocabulary | directional enter/exit, popover origin | RouteTransition, panels |
| improve-animations | audit before build | navigation-motion-audit.md |
| review-animations | reduced motion, duration budget | this doc |

## Fallback

View Transitions API not required; Motion `AnimatePresence` on route container is the primary path.
