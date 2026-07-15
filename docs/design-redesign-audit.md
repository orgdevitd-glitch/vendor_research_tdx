# Design Redesign Audit

Аудит выполнен перед переработкой интерфейса Vendor Scope (Research Instrument).

## Сводная таблица

| Экран / компонент | Текущая проблема | Новое решение | Почему станет лучше |
| ----------------- | ---------------- | ------------- | ------------------- |
| Экран входа | Центрированная card, generic shadcn | Полноэкранная редакционная сетка, крупный код, жёлтый маркер | Ощущение рабочей области, не «форма в карточке» |
| Главная | Заголовок + кнопка по центру | Hero + процесс INPUT→REPORT + принципы 01–03 | Продукт объясняет себя, есть характер |
| Форма | Одна узкая Card, ProgressSteps сверху | Двухколоночный workspace: rail + поля, directional transitions | Процесс управляемый, не «длинный список полей» |
| Tag input | Мелкие pills без motion | Анимированное появление/удаление, чёткие границы | Тактильность и обратная связь |
| Приоритетные источники | Обычный TagInput для URL | Отдельный блок со строками, hostname, жёлтый маркер | Визуально отличим, понятнее роль |
| Review | dl внутри card | Редакционная сетка + sticky «Готово к запуску» | Настоящий review, не повтор формы |
| Подтверждение запуска | Card + StageIndicator список | Hero-маркер + journey map + copy без toast | Сильный момент «анализ запущен» |
| Pipeline | Кружочки + check, фиолетовый accent | Вертикальная траектория, жёлтые/чёрные маркеры, aria-live | Живая карта исследования |
| Результат | Колонка секций и cards | Executive report: hero, summary, score panel, split | Управленческий отчёт, не dashboard |
| Score bars | Фиолетовые сегменты | Чёрные сегменты, крупное число, stagger once | Читаемость и акцент на данных |
| Кнопки | primary accent purple | black / yellow / secondary / ghost + press 0.97 | Системная иерархия CTA |
| Навигация | Header в card-стиле | Тонкая панель 68px, blur, BrandMark | Platform chrome, не блок контента |
| Mobile | Уменьшенный desktop | Sticky step header + bottom action bar | Отдельная мобильная логика |

## Motion findings (improve-animations)

| Severity | Finding | Fix |
| -------- | ------- | --- |
| HIGH | Нет directional step transitions | `DirectionalStepTransition` 240ms ease-out |
| HIGH | Card-heavy layout без spatial logic | Workspace grid + rail |
| MEDIUM | Polling 2.5s | 3000ms per spec |
| MEDIUM | Нет aria-live на pipeline | `ResearchJourney` role=status |
| MEDIUM | Tag add/remove без motion | motion/react layout + scale |
| LOW | Copy link via toast only | Inline button state «Скопировано» |

## Что не менялось

- Маршруты, API, auth, mock pipeline
- Zod-схемы и business logic формы
- Backend
