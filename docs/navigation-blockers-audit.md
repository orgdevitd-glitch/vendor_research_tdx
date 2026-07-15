# Navigation Blockers Audit (UX Stage 4)

| Сценарий | Ожидание | Фактическое поведение (до) | Причина | Исправление | Тест |
| -------- | -------- | -------------------------- | ------- | ----------- | ---- |
| Form step → next | Переход на следующий шаг | Иногда кнопка не реагирует | `AnimatePresence mode="wait"` на route + step transition; stale `isSubmitting` | Route transition `mode="popLayout"`; cleanup `submittingRef` on unmount | `navigation.integration.test.tsx` rapid nav |
| Browser back mid-form | Возврат на предыдущий шаг | Уход с формы целиком | Шаг только в state, не в URL | `?step=` синхронизирован с draft и history | `route-config.test.ts` |
| Unknown `?step=` | Fallback на vendor или draft | Пустой/неверный экран | Нет валидации query | `resolveFormStep()` + redirect на mount | `navigation.test.ts` |
| Leave form with draft | Confirm dialog | Иногда overlay блокировал UI | Dialog без cleanup overlay state | `activeOverlay` в context; cancel сбрасывает | `navigation.integration.test.tsx` cancel |
| Review double submit | Одна заявка | Риск повторного create | Нет guard на повторный click | `submittingRef` + `create.isPending` | manual + wizard code |
| Processing URL legacy | Открывается status | 404 или пустой экран | Неканонический `/research/:token` | Redirect `replace` → `/status` | `navigation.test.ts` legacy |
| Result URL legacy | Открывается result | Разные path patterns | `/research/result/:token` vs canonical | Redirect → `/research/:token/result` | `LegacyResearchRedirect` |
| Completed on status URL | Redirect to result | Зависание на loading | Redirect без guard abstraction | `guardResearchStatusRoute()` | `navigation.test.ts` |
| Processing on result URL | Redirect to status | Пустой result | Нет обратного guard | `guardResearchResultRoute()` | `navigation.test.ts` |
| Scope validation error | Focus на поле | Только toast/общая ошибка | scope schema не ставил field errors | `setError` + `focusField()` | manual |
| Wordmark during form | Confirm if dirty | Мгновенный уход | `goHome()` без guard | `requestLeaveToHome()` в header | integration cancel test |
| Mobile menu open + navigate | Menu закрывается, route меняется | Overlay мог остаться | AnimatePresence exit | `setMobileOpen(false)` before nav | manual |
| Open process map + back | Panel закрывается | Focus trap / overlay | Panel без overlay tracking | `setActiveOverlay('process-map')` | manual + debug panel |
| Refresh on form step | Тот же шаг | Сброс на vendor | URL без step | `?step=` + sessionStorage draft | manual |
| Invalid public token | Error state с выходами | Пустой экран | Только generic error | ErrorState + Home / New / Retry | `ResearchStatusPage` |

## Проверенные сценарии (после исправления)

- Login → Home
- Home → Новый анализ
- vendor → scope → initiator → review → Processing → Result
- Назад на каждом шаге, wordmark, browser back/forward
- Refresh на шагах формы
- Cancel / Confirm в leave dialog
- Legacy URL redirects
- Unknown token error states
- Быстрый forward-back (100 ms)

## Debug mode

`VITE_NAVIGATION_DEBUG=true` — панель path, query, direction, overlay, dirty, last action.
