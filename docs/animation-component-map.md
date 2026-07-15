# Animation Component Map

| Компонент | Экран | Trigger | Duration | Повтор | Reduced motion |
| --------- | ----- | ------- | -------- | ------ | -------------- |
| `AnimatedResearchBeam` | Home hero | mount + interval | 6.5s cycle | ambient loop | static lines |
| `FloatingContextChip` | Hero, Processing | stage change | 220ms | no | opacity only |
| `BlurReveal` | Home, Result | viewport enter | 260ms | once | fade, no blur |
| `NumberTicker` | Home output, Result | inView once | 600ms | once | instant value |
| `SourcePulse` | Home how-it-works | mount | 6000ms | loop | hidden |
| `AnimatedList` | Home how, Processing feed | item change | 220ms | per event | opacity |
| `RouteTransition` | all routes | path change | 240ms | no | crossfade |
| `DirectionalStepTransition` | Form | step key | 240ms | no | instant |
| `ProcessMapSheet` | Header | open | 320ms | no | fade |
| `CurrentStageSheet` | Processing | open | 280ms | no | fade |
| `MethodologySheet` | Result | open | 280ms | no | fade |
| `ScrollProgress` | Home, Result | scroll | spring | no | hidden |
| `headShake` | Login | auth error | 320ms | once | color only |
| `ProductAudienceSwitcher` | Home | tab change | 220ms | no | crossfade |
| `ResearchJourney` | Processing | poll update | 180ms | no | no pulse |

## Density rules

- **Primary:** 1 per screen (beam / step / journey / recommendation)
- **Supporting:** up to 4 (blur, ticker, notice, collapsible)
- **Ambient:** max 1 loop (beam path OR source pulse)

Tokens: `--motion-fast` 140ms, `--motion-base` 180ms, `--motion-route` 240ms, `--motion-panel` 320ms, `--motion-ambient` 6000ms.
