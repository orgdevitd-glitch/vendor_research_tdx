# Visual Direction — Research Instrument

## Концепция

Vendor Scope — **точный инструмент исследования**, не форма заявки. Визуальный язык: белый холст, чёрная типографика, жёлтый как сигнал активности, красный только для ошибок.

## Палитра

| Token | Value | Role |
| ----- | ----- | ---- |
| `--color-white` | #FFFFFF | Canvas, surfaces |
| `--color-black` | #010101 | Text, lines, primary buttons |
| `--color-yellow` | #F8BC03 | Active step, markers, key CTA |
| `--color-danger` | #E5484D | Errors only |

Neutrals: black alpha (`--black-02` … `--black-72`). No extra grey palette.

## Сетка

- Max width 1440px
- Gutter `clamp(1rem, 3vw, 4rem)`
- Context rail 260–340px (desktop)
- Content 700–900px

## Typography

System stack: SF Pro → Inter → Segoe UI. Scale `--text-xs` … `--text-2xl`. Tabular nums for IDs/scores.

## Motion personality

- UI: CSS transitions, `--ease-out`, 140–320ms
- Steps: directional translate 16px + opacity
- Springs: only for layout/marker (bounce 0.15) — sparingly
- No `transition: all`, no `scale(0)` entrances
- Reduced motion: opacity/color only

## Экраны

1. **Login** — editorial split, yellow access line
2. **Home** — hero + process visual + principles row
3. **Form** — rail + fields + sticky actions (mobile)
4. **Processing** — journey map with active stage expand
5. **Result** — recommendation hero + editorial summary

## Brand

`BrandMark`: black square + yellow dot/line. `Wordmark`: text-only, replaceable.

## Files

- `src/styles/tokens.css`
- `src/styles/typography.css`
- `src/styles/motion.css`
- `src/styles/components.css`
