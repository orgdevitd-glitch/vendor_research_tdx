# External UI Patterns

| Источник | Компонент или подход | Где использован | Как адаптирован |
| -------- | -------------------- | --------------- | --------------- |
| Magic UI | Animated Beam | `AnimatedResearchBeam` — Home hero | Чёрные линии, жёлтый beam без glow; 6s cycle; reduced = static |
| Magic UI | Blur Fade | `BlurReveal` — Home sections, Result | 8px shift, 260ms, once in viewport; reduced = fade |
| Magic UI | Animated List | `AnimatedList`, `ResearchActivityFeed` | 220ms popLayout; yellow dot marker |
| Magic UI | Number Ticker | `NumberReveal` / `NumberTicker` | One-shot count on inView; reduced = final value |
| Magic UI | Scroll Progress | `ScrollProgress` | 2px yellow line under header |
| shadcn/ui | Sheet / Dialog behavior | `ProcessMapSheet`, `CurrentStageSheet`, `MethodologySheet`, `UnsavedChangesGuard` | Radix-less portal + focus trap + Escape; custom white/black/yellow visual |
| shadcn/ui | Collapsible pattern | `ProductBoundaries` mobile | Native button toggle, no default theme |
| Animate.css | headShake (adapted) | `LoginForm` on wrong code | 320ms, 3px amplitude, local input only |
| Animate.css | fadeInUp (adapted) | available as `.animate-fade-in-up-once` | 8px, 260ms — for onboarding notices |

## Не использовано (по ТЗ)

Meteors, Particles, Confetti, Aurora, Rainbow Button, Sparkles, Globe, Retro Grid, Warp, shimmer cards.

## Принцип адаптации

Копируем паттерн и логику motion, не пакет целиком. Все easing через `--ease-product` / `--ease-spatial`. Palette: `#FFFFFF`, `#010101`, `#F8BC03`, `#E5484D`.
