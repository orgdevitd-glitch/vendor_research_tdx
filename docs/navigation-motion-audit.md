# Navigation & Motion Audit (Stage 3)

Аудит перед внедрением цельной навигации и route-level motion.

## Таблица переходов

| Откуда | Куда | Текущая проблема | Что видит пользователь | Новое решение |
| ------ | ---- | ---------------- | ---------------------- | ------------- |
| Login | Home | Replace без transition; header появляется резко | Скачок в workspace | Replace crossfade; shell после auth |
| Home | New Research | Instant mount; нет контекста «куда» | Новая страница без направления | Forward transition; breadcrumb «Главная / Новый анализ» |
| Form step N → N+1 | Next step | Только внутренний `useState`; refresh сбрасывает шаг в draft, но URL не отражает шаг | Неясно, на каком шаге; back браузера уходит с формы | `?step=` в URL; browser back между шагами |
| Form → Review | Step 3 | Нет явного «проверка» в URL | Ещё одна смена формы | `?step=review` + sticky summary |
| Review → Processing | `/research/:token` | Жёсткий navigate; form unmount; нет объяснения, что страница закрываема | Резкая смена | Forward + notice «можно закрыть»; draft clear |
| Processing → Home | Link | Нет guard-текста; кажется, что задача прервётся | Сомнение | Back → Home с strip «продолжится в фоне» |
| Processing → Result | Auto Navigate | Instant replace при completed | Белая вспышка / скачок | Replace crossfade + reveal на Result |
| Result → New Research | Link | Нет связи с предыдущим | Новый старт без контекста | Forward; clear draft |
| Result → Home | Link | Ок, но без transition | Резко | Back/forward transition |
| Any → 404 | Navigate | Login-less 404 вне shell inconsistently | Тупик возможен | Exit actions: Home / New |
| Browser back after submit | Review | Риск повторного ощущения формы | Путаница | Form marked submitted; back → Home, не Review |
| Refresh mid-form | Same | Step only in sessionStorage; URL `/research/new` | Потеря визуального шага | Sync step ↔ search param |
| Direct result URL | Result | Работает при сессии | Ок | Keep + session history |
| Unsaved leave form | Home | Нет confirm | Потеря доверия | Dialog: данные в вкладке сохранятся |
| AppHeader | — | Нет контекста раздела; wordmark без guard | Неясно где пользователь | Context label + Process Map + smart back |

## Motion findings (improve-animations)

| # | Severity | Finding | Fix |
| - | -------- | ------- | --- |
| 1 | HIGH | Нет route-level transitions | `RouteTransition` forward/back/replace |
| 2 | HIGH | AppShell ok, но header без context | Context rail in header |
| 3 | HIGH | Form step not in URL | `?step=` + history |
| 4 | MEDIUM | Нет pending nav indicator | Yellow 2px line with 180ms delay |
| 5 | MEDIUM | Polling может дергать scroll | Scroll freeze on processing updates |
| 6 | MEDIUM | Focus не управляется после route change | Focus `h1` via FocusManager |
| 7 | LOW | Нет process map panel | Flyout ProcessMapPanel |

## App Shell

Сейчас: `WorkspaceShell` = Header + Outlet — уже persistent внутри protected routes. Login вне shell — ок.

Проблема: Login ↔ Home полностью меняет дерево → допустимо через replace.

## Не ломать

Auth, API, mock pipeline, draft storage key, public tokens.
