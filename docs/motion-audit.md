# Motion Audit (post-redesign)

Strict review against Emil Kowalski animation principles and project spec.

## Verdict

Motion system is **cohesive and purpose-driven**. No blocking HIGH issues. Reduced motion supported globally.

## Motion audit table

| Компонент | Trigger | Анимация | Duration / spring | Easing | Purpose | Reduced motion |
| --------- | ------- | -------- | ----------------- | ------ | ------- | -------------- |
| Button | pointer-down | scale 0.97 | 140ms | ease-out | Press feedback | none |
| TagInput tag | add | opacity + scale 0.96→1 | 180ms | ease-out | Confirm tag created | opacity only |
| TagInput tag | remove | scale 0.92 + opacity | 100ms | ease-out | Faster exit | opacity only |
| Form step | next/back | translateX ±16 + opacity | 240ms | ease-out | Spatial direction | opacity only |
| Login error | invalid code | translateX -4 + opacity | 160ms | ease-out | Local error cue | opacity only |
| Launch button | submit | crossfade + blur 2px | 180ms | ease-out | State morph | instant text swap |
| ProcessFlowVisual | auto/hover | marker color/scale | 280ms | ease-out | Explain pipeline | static |
| ScoreBar | mount | segment scaleX stagger | 280ms + 50ms | ease-out | One-time reveal | instant fill |
| Journey stage | active | layout + bg yellow-8 | 280ms | ease-out | Expand active step | no translate |
| Active marker | processing | pulse-soft opacity | 2.4s loop | ease-in-out | Breathing, low amp | static |
| Home principles | in view | translateY 8 + opacity | 320ms | ease-out | Section reveal | opacity only |
| Session list row | hover (fine) | arrow translateX | 140ms | ease-out | Affordance | none on touch |

## Skills application

| Skill | Rules used | Implementation |
| ----- | ---------- | -------------- |
| emil-design-eng | No `transition: all`; ease-out for UI; press scale; purpose before motion | tokens, Button, motion.css |
| apple-design | Instant feedback, calm depth, hierarchy, no decorative noise | white canvas, thin borders, system type |
| animation-vocabulary | Enter from slight offset not scale(0); stagger for sequences | steps, tags, scores |
| improve-animations | Audit before build; frequency-aware motion | docs/design-redesign-audit.md |
| review-animations | No ease-in on UI; transform+opacity only; reduced motion | this document |

## Remaining LOW items

- HomePage hero could use `@starting-style` progressive enhancement (optional)
- Dialog/tooltip not heavily used in MVP — defer until needed

## Performance

No Canvas/WebGL/Lottie. Motion library used only where layout animation needed (tags, steps). CSS for press/hover/score.
