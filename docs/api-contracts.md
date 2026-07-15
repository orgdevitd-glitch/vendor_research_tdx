# API Contracts

Base path: `/api`. JSON bodies use `Content-Type: application/json`.

**Auth (user routes):** HttpOnly cookie `vs_session`.  
**Auth (worker):** header `x-internal-secret: <INTERNAL_TASK_SECRET>` (timing-safe compare).

Optional create header: `idempotency-key` (also accepted on the research body as `idempotencyKey`).

---

## AppError / failure envelope

Errors returned by the error middleware and auth failures:

```json
{
  "ok": false,
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Human-readable, safe message",
    "details": null,
    "requestId": "optional-request-id"
  }
}
```

(`createAppError` may omit `ok`/`requestId` depending on call site; clients should read `error.code` / `error.message`. Prefer treating any non-2xx JSON with `error.code` as an AppError.)

| Field | Type | Notes |
| --- | --- | --- |
| `error.code` | string | Stable machine code |
| `error.message` | string | Safe for clients; RU copy OK; never stacks/secrets |
| `error.details` | unknown | Optional (e.g. Zod `flatten()`) |
| `error.requestId` | string | When request-id middleware ran |

### Typical status codes

| HTTP | When |
| --- | --- |
| `200` | Success |
| `201` | Research created |
| `202` | Internal process accepted |
| `400` | Validation / invalid state |
| `401` | Bad access code / missing session |
| `403` | Bad internal secret |
| `404` | Unknown token / id |
| `429` | Rate limited / active research limit |
| `500` | Unexpected (sanitized) |
| `503` | Misconfigured Google / providers |

---

## Auth cookie

| Property | Value |
| --- | --- |
| Name | `vs_session` (`COOKIE_NAME`) |
| HttpOnly | `true` |
| Secure | `COOKIE_SECURE` or production |
| SameSite | `Lax` |
| Path | `/` |
| TTL | `SESSION_TTL_HOURS` (default **8**) |

Value is an opaque session id. Login rate limit: **`RATE_LIMIT_MAX_ATTEMPTS` / `RATE_LIMIT_WINDOW_MS`** — default **5 / 15 minutes**.

---

## `POST /api/auth/login`

### Request

```json
{
  "accessCode": "string"
}
```

Verified with Argon2id against **`APP_ACCESS_CODE_HASH`**.

### Response `200`

```json
{
  "authenticated": true,
  "expiresAt": "2026-07-15T02:00:00.000Z"
}
```

Sets `Set-Cookie: vs_session=...`.

### Errors

| Status | Code |
| --- | --- |
| `400` | `VALIDATION_ERROR` |
| `401` | `INVALID_CREDENTIALS` |
| `429` | `RATE_LIMITED` |

---

## `POST /api/auth/logout`

### Response `200`

```json
{ "ok": true }
```

Clears `vs_session`.

---

## `GET /api/auth/session`

### Response `200`

```json
{ "authenticated": true, "expiresAt": "2026-07-15T02:00:00.000Z" }
```

or

```json
{ "authenticated": false }
```

---

## `GET /api/auth/features`

Requires session. Feature flags for UI:

```json
{
  "quickDepth": false,
  "extendedDepth": false,
  "mockMode": true
}
```

---

## `POST /api/research`

Requires session. Creates a research job and enqueues processing.

### Request (canonical form)

```json
{
  "idempotencyKey": "client-generated-uuid",
  "vendorName": "ООО Пример",
  "officialWebsite": "https://example.com",
  "country": "RU",
  "analysisRegion": "Россия / СНГ",
  "categories": ["IT / SaaS"],
  "knownBrands": ["ExampleBrand"],
  "knownCompetitors": ["Competitor A"],
  "prioritySources": ["https://example.com/about"],
  "researchGoal": "Предварительная оценка для тендера",
  "additionalContext": "Optional notes…",
  "initiatorName": "Иван Иванов",
  "initiatorEmail": "buyer@company.com",
  "depth": "standard"
}
```

| Field | Required | Notes |
| --- | --- | --- |
| `idempotencyKey` | yes* | Dedupes create per session (*required by orchestrator) |
| `vendorName` | yes | |
| `officialWebsite` | no | Normalized URL |
| `country` | yes | |
| `analysisRegion` | yes | Search/analysis geography |
| `categories` | yes | 1–`MAX_CATEGORIES` (5) |
| `knownBrands` | yes | 1–`MAX_BRANDS` (10) |
| `knownCompetitors` | no | max 10 |
| `prioritySources` | no | URLs, max 10 |
| `researchGoal` | no | |
| `additionalContext` | no | max 5000 chars |
| `initiatorName` | yes | |
| `initiatorEmail` | yes | Notification recipient |
| `depth` | no | `standard` \| `quick` \| `extended` (flags gate quick/extended) |

Limits: `config/research-limits.ts`. Active jobs per session: `MAX_ACTIVE_RESEARCHES_PER_SESSION` (default 2) → `429` `ACTIVE_LIMIT`.

### Response `201` — `ResearchPublicView`

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "displayId": "VENDOR-20260714-0007",
  "publicToken": "…",
  "status": "queued",
  "stage": "request_received",
  "statusLabel": "В очереди",
  "stageLabel": "Заявка принята",
  "vendorName": "ООО Пример",
  "initiatorName": "Иван Иванов",
  "initiatorEmail": "buyer@company.com",
  "createdAt": "2026-07-14T12:00:00.000Z",
  "updatedAt": "2026-07-14T12:00:00.000Z",
  "completedAt": null,
  "result": null,
  "failureReason": null
}
```

---

## `GET /api/research`

Requires session. Lists researches for the current session.

```json
{
  "items": [ /* ResearchPublicView[] */ ]
}
```

---

## `GET /api/research/result/:publicToken`

Requires session. Returns current `ResearchPublicView` (poll while `status` is `queued` / `processing`).

### Completed `result` shape

```json
{
  "executiveSummary": "…",
  "recommendation": "go",
  "confidence": 4,
  "strengths": ["…"],
  "risks": ["…"],
  "missingInfo": ["…"],
  "scores": {
    "reliability": 4,
    "market_presence": 3,
    "product_fit": 4,
    "financial_signals": 3,
    "risk_flags": 4
  }
}
```

Scores and `confidence` are integers **1–5**.  
`recommendation`: `go` | `conditional` | `no_go`.

**No Drive URLs** in the public view.

### Failed

`status: "failed"`, `failureReason` set to a safe RU message (raw provider errors are not exposed).

---

## `POST /api/research/result/:publicToken/retry`

Requires session. Allowed only when `status === "failed"`.

### Response `200`

Updated `ResearchPublicView` with `status: "queued"` and a new queue attempt.

### Errors

| Status | Code |
| --- | --- |
| `400` | `INVALID_STATE` |
| `404` | `NOT_FOUND` |

---

## `POST /api/internal/research/:id/process`

Worker entry (Cloud Tasks / local queue). **Not** for browsers.

### Headers

```http
x-internal-secret: <INTERNAL_TASK_SECRET>
```

### Body

```json
{ "attempt": 0 }
```

### Response `202`

```json
{
  "accepted": true,
  "researchId": "550e8400-e29b-41d4-a716-446655440000"
}
```

Processing continues asynchronously after accept. Handler is idempotent (in-flight set + checkpoints).

### Errors

| Status | Code |
| --- | --- |
| `403` | `FORBIDDEN` |
| `400` | `VALIDATION_ERROR` |

---

## `GET /api/health`

No auth.

```json
{
  "status": "ok",
  "app": "Vendor Scope",
  "mock": true,
  "timestamp": "2026-07-14T12:00:00.000Z",
  "metrics": {}
}
```

---

## Status & stage enums

### `status`

| Value | Label |
| --- | --- |
| `queued` | В очереди |
| `processing` | В обработке |
| `review_required` | Требуется проверка |
| `completed` | Завершено |
| `failed` | Ошибка |
| `cancelled` | Отменено |

### `stage`

| Value | Label |
| --- | --- |
| `request_received` | Заявка принята |
| `search_prepared` | Подготовка поиска |
| `searching` | Поиск источников |
| `sources_normalized` | Обработка источников |
| `analyzing` | Анализ |
| `validating` | Проверка результата |
| `storing_artifacts` | Сохранение материалов |
| `generating_report` | Формирование отчёта |
| `writing_result` | Запись результата |
| `notifying` | Уведомление |
| `completed` | Готово |

---

## CORS

Prefer same-origin (Vite proxy in dev). Production: Express serves built UI or an explicit origin allowlist with credentials.

---

## Related

- [architecture.md](./architecture.md)
- [research-pipeline.md](./research-pipeline.md)
- [security.md](./security.md)
