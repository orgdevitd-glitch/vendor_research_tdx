# Navigation Map

## Маршруты

| Маршрут | Назначение | Назад | Главная | Следующий шаг | Transition |
| ------- | ---------- | ----- | ------- | ------------- | ---------- |
| `/login` | Вход по коду | — | — | Home (replace) | replace |
| `/` | Главная | — | — | New research | replace/forward |
| `/research/new?step=vendor` | Шаг 1 | Home (confirm) | Wordmark | scope | forward/back |
| `/research/new?step=scope` | Шаг 2 | vendor | Wordmark | initiator | forward/back |
| `/research/new?step=initiator` | Шаг 3 | scope | Wordmark | review | forward/back |
| `/research/new?step=review` | Проверка | initiator | Wordmark | Processing | forward |
| `/research/:token` | Processing | Home (фон) | Wordmark | Result (auto) | forward/replace |
| `/research/result/:token` | Result | Home | Wordmark | New research | reveal |
| `/404` | Not found | Home | Home | New / Login | replace |

## Пользовательские пути

1. Login → Home → New → steps → Review → Processing → (close OK) → Result via link
2. Home → Continue draft
3. Home → Active research strip → Processing
4. Session list → Result / Processing

## Browser back

- Between form steps: previous `?step=`
- After submit: Processing uses `replace` — back does not reopen Review
- Processing → Home: research continues
- Result → previous history entry

## Draft

`sessionStorage` key `vendor-scope:research-draft` stores step + fields. Cleared on successful submit.

## Session research links

`vendor-scope:session-research` — max 5 tokens/metadata, clearable from Home.

## Error exits

Not found / missing research: Home, New analysis, Retry, Login again.
