# Navigation State Machine

## Screens

```ts
type AppScreen =
  | "login"
  | "home"
  | "vendor_step"
  | "scope_step"
  | "initiator_step"
  | "review_step"
  | "processing"
  | "result"
  | "not_found"
  | "error";
```

## Canonical routes

```text
/login
/
/research/new?step=vendor|scope|initiator|review
/research/:publicToken/status
/research/:publicToken/result
/404
```

Legacy (redirect via `replace`):

- `/research/:token` → `/research/:token/status`
- `/research/result/:token` → `/research/:token/result`

## Centralized helpers

| Helper | Target |
| ------ | ------ |
| `goHome()` | `/` |
| `startResearch()` | `/research/new?step=vendor` |
| `goToResearchStep(step)` | `/research/new?step=` |
| `openResearchStatus(token)` | `/research/:token/status` |
| `openResearchResult(token)` | `/research/:token/result` |
| `goToProcessing(token)` | status, replace |
| `goToResult(token)` | result, reveal |
| `goBackSafely()` | history back or home |
| `requestLeaveToHome()` | confirm if form dirty |

Implementation: `src/navigation/navigation-service.ts`, `navigation-context.tsx`.

## Transition table

See `NAVIGATION_TRANSITIONS` in `src/navigation/navigation-state-machine.ts`.

## Route guards

- `guardResearchStatusRoute` — completed → result
- `guardResearchResultRoute` — queued/processing → status
- `resolveFormStep` — unknown step → draft or vendor

## Route transitions

Single manager: `RouteTransition` with `AnimatePresence mode="popLayout"`, reduced motion crossfade.

No CSS View Transitions, no Animate.css on routes.
