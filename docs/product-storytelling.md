# Product Storytelling (Home)

Семь смысловых зон главной страницы:

| # | Зона | Компонент | Цель |
| - | ---- | --------- | ---- |
| 1 | Hero | `AnimatedResearchBeam`, CTA | Объяснить продукт за 5 секунд |
| 2 | Для чего | `BlurReveal`, numbered lines | Три проблемы ручного поиска |
| 3 | Как работает | `AnimatedList`, `ProductJourneyMap` | 5 этапов pipeline |
| 4 | Для кого | `ProductAudienceSwitcher` | Три аудитории с переключателем |
| 5 | Что анализируется | `ProductCapabilitiesMap` | Bento-карта направлений |
| 6 | Что получает пользователь | `ProductOutputPreview`, `InsightPreview` | Demo output + NumberTicker |
| 7 | Границы | `ProductBoundaries` | Делает / не делает |

## ProductJourneyMap modes

| Mode | Где | Поведение |
| ---- | --- | --------- |
| `explainer` | Home (desktop) | Полные описания этапов |
| `navigation` | Process Map Sheet | Текущая позиция пользователя |
| `live` | Processing sidebar | Активный этап + pulse |

Единый источник данных: `PRODUCT_JOURNEY_STEPS` в `ProductJourneyMap.tsx`.

## Processing storytelling

- `ProductJourneyMap` mode `live`
- `ResearchActivityFeed` — последние 5 событий из stage API
- Dismissible notice «Страницу можно закрыть»
- `CurrentStageSheet` — объяснение текущего этапа

## Result storytelling

- `ScrollProgress`
- `BlurReveal` section enter (once per viewport)
- Source summary counters (demo from result metadata)
- Report section map (desktop sidebar + mobile scroll)
- `MethodologySheet`
