# Navigation Test Matrix

| Case | Expected |
| ---- | -------- |
| Login → Home | Replace, shell appears |
| Home → Form | Forward, `?step=vendor` |
| Step next/back | URL step updates, directional motion |
| Refresh on step 2 | Restores scope + draft fields |
| Leave form with data | Confirm dialog; draft kept |
| Review → Processing | replace; draft cleared |
| Close Processing | Home; research continues |
| Completed auto | Processing → Result reveal |
| Direct result URL | Opens with session |
| Unknown token | Error + exits |
| Browser back after submit | Not Review loop |
| Mobile menu | Bottom sheet, Escape |
| Process map | Panel from header |
| Reduced motion | Opacity-only routes |

Automated: `route-config.test.ts`, `draft.test.ts`, existing smoke/unit suite.
