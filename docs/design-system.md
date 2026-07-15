# Design System — Premium Research Workspace

Vendor Scope UI is a **Premium Research Workspace**: calm, precise, light-first. Internal research tool — not a flashy “AI product” landing page.

Subtitle: **Предварительная оценка вендоров**.

---

## Principles

1. **Light-first** — default light surface; dark mode is not an MVP goal.
2. **Accent sparingly** — purple accent for focus/CTA only.
3. **No AI aesthetics** — no neon glow, mesh gradients, sparkle metaphors.
4. **One job per view** — login, form, or result.
5. **Typography** — Geist Sans or Inter; comfortable Russian line-height.
6. **Scores 1–5** — ScoreBar + criteria from `config/vendor-evaluation-criteria.ts`.

---

## CSS variables

Target tokens (map into Tailwind / HSL theme as implemented):

```css
:root {
  --background: #f6f6f3;
  --foreground: #1c1c1a;
  --card: #ffffff;
  --muted: #6b6b66;
  --border: #e4e4de;
  --accent: #6558d3;
  --accent-foreground: #ffffff;
  --success: #2f9b6a;
  --warning: #c9851a;
  --danger: #c44a4a;
  --radius: 10px;

  --score-track: #e8e8e2;
  --score-fill: var(--accent);
  --font-sans: "Geist Sans", "Inter", system-ui, sans-serif;
}
```

| Token | Role |
| --- | --- |
| `--background` | Page canvas `#f6f6f3` |
| `--foreground` | Primary text |
| `--card` | Elevated interactive containers only |
| `--muted` | Secondary labels |
| `--border` | Separators |
| `--accent` | `#6558d3` — primary button, active stage, score fill (sparingly) |
| `--success` / `--warning` / `--danger` | Status |
| `--radius` | Corner radius |

Tailwind already maps semantic colors via CSS variables (`background`, `foreground`, `accent`, `success`, `warning`, …).

---

## Typography

| Use | Font |
| --- | --- |
| UI / body | **Geist Sans** (preferred) or **Inter** |
| Mono | Geist Mono / system mono for `displayId` |

---

## Components

### ScoreBar (1–5)

Dimensions (labels RU):

| Key | Label |
| --- | --- |
| `reliability` | Надёжность |
| `market_presence` | Присутствие на рынке |
| `product_fit` | Соответствие продукта |
| `financial_signals` | Финансовые сигналы |
| `risk_flags` | Риск-флаги |

Also show `confidence` (1–5) and recommendation: Рекомендуется / Условно / Не рекомендуется.

### Stage indicators

Stepper using Russian `stageLabel` values from the pipeline. States: pending / active (accent) / done (success) / error (danger).

### Buttons & forms

- Primary: accent fill; press scale **0.97** (see [motion-audit.md](./motion-audit.md)).
- Cards only when they group interaction; no marketing card stacks.

### Result view

Vendor name + `displayId`, stage stepper while running, scores + executive summary + strengths/risks when complete, retry on failure.

---

## Brand

- **Vendor Scope** visible on the first screen
- Subtitle **Предварительная оценка вендоров**

---

## Anti-patterns

Purple mesh heroes, dark-default, glow orbs, emoji UI, `transition: all`, pill spam.

---

## Related

- [motion-audit.md](./motion-audit.md)
- [research-pipeline.md](./research-pipeline.md)
