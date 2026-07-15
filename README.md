# Vendor Scope

**Предварительная оценка вендоров**

Premium Research Workspace for preliminary vendor assessment. Teams submit a vendor profile; Vendor Scope searches public signals (Perplexity), analyzes risk/fit (OpenAI), stores state in Google Sheets, writes artifacts to Google Drive, and notifies stakeholders by email (Gmail).

| | |
| --- | --- |
| **Stack** | React + TypeScript (Vite), Express API, Google Sheets storage, Drive reports, Perplexity search, OpenAI analysis |
| **Local default** | `MOCK_RESEARCH_API=true` |
| **Docs** | [`docs/`](./docs/) · [`infra/`](./infra/) |

---

## Table of contents

1. [Overview](#1-overview)
2. [Product purpose](#2-product-purpose)
3. [Architecture](#3-architecture)
4. [Quick start (mock mode)](#4-quick-start-mock-mode)
5. [Access code / auth:hash](#5-access-code--authhash)
6. [Environment variables](#6-environment-variables)
7. [Research form flow](#7-research-form-flow)
8. [Pipeline stages](#8-pipeline-stages)
9. [Mock mode](#9-mock-mode)
10. [Google setup](#10-google-setup)
11. [Perplexity / OpenAI](#11-perplexity--openai)
12. [Notifications](#12-notifications)
13. [Task queue (local vs Cloud Tasks)](#13-task-queue-local-vs-cloud-tasks)
14. [Docker](#14-docker)
15. [Cloud Run](#15-cloud-run)
16. [Self-hosted](#16-self-hosted)
17. [API overview](#17-api-overview)
18. [Testing](#18-testing)
19. [Security notes](#19-security-notes)
20. [Known limitations / roadmap](#20-known-limitations--roadmap)

---

## 1. Overview

Vendor Scope turns a short vendor intake form into a structured preliminary assessment: scores (1–5), recommendation, strengths/risks, and an internal Drive report. **Google Sheets** is the system of record; **Google Drive** holds `search.json`, `analysis.json`, and the report Doc. Access is gated by a shared **access code** (Argon2id → HttpOnly session). Async work uses a **task queue** (`local` or Cloud Tasks).

---

## 2. Product purpose

- Speed up **preliminary** vendor due diligence before deeper procurement reviews.
- Produce a consistent packet: search evidence + LLM analysis + human-readable report.
- Calm **Premium Research Workspace** UX with Russian stage labels.
- Keep end users out of Drive IAM — results in-app + email.

Not in MVP: multi-tenant orgs, per-user RBAC, payments, full compliance certification.

---

## 3. Architecture

**Web (React TS)** → **Express** → **orchestrator / pipeline** → ports:

`SearchProvider` · `AnalysisProvider` · `ResearchRepository` · `TaskQueue` · `ReportStorage` · `NotificationService` · `AuthService`

Flow: **User → Web → Backend → Sheets → Queue → Perplexity → OpenAI → Drive → Gmail**

Details: [docs/architecture.md](./docs/architecture.md).

---

## 4. Quick start (mock mode)

```bash
npm ci
npm run auth:hash -- "your-local-code"
# paste hash into .env as APP_ACCESS_CODE_HASH
cp .env.example .env   # ensure MOCK_RESEARCH_API=true
npm run dev            # Vite :5173 + API :3001
```

Sign in → submit research → watch stages with mock search/analysis.

Health: `GET http://localhost:3001/api/health`.

---

## 5. Access code / auth:hash

```bash
npm run auth:hash -- "your-strong-access-code"
```

Set **`APP_ACCESS_CODE_HASH`** only — never plaintext (including `123`) in env, git, or frontend. Login rate limit: **5 / 15 min**. See [docs/security.md](./docs/security.md).

---

## 6. Environment variables

Aligned with `.env.example` / `server/config/env.ts`:

| Variable | Notes |
| --- | --- |
| `APP_NAME` | Default `Vendor Scope` |
| `APP_URL` | Frontend origin (dev `http://localhost:5173`) |
| `PORT` | API port (default `3001`) |
| `NODE_ENV` | `development` \| `test` \| `production` |
| `MOCK_RESEARCH_API` | Default **`true`** |
| `APP_ACCESS_CODE_HASH` | Argon2id hash (**required** for real login) |
| `SESSION_SECRET` | Min 16 chars |
| `SESSION_TTL_HOURS` | Default `8` |
| `COOKIE_SECURE` | `true` on HTTPS |
| `TASK_QUEUE_PROVIDER` | `local` \| `cloud_tasks` |
| `INTERNAL_TASK_SECRET` | Worker header `x-internal-secret` |
| `INTERNAL_TASK_BASE_URL` | Base URL for queue callbacks |
| `RATE_LIMIT_WINDOW_MS` | Default `900000` (15m) |
| `RATE_LIMIT_MAX_ATTEMPTS` | Default `5` |
| `PERPLEXITY_API_KEY` / `PERPLEXITY_BASE_URL` | Search |
| `OPENAI_API_KEY` / `OPENAI_MODEL` | Analysis |
| `GOOGLE_APPLICATION_CREDENTIALS` | SA JSON path |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` / `GOOGLE_REFRESH_TOKEN` | OAuth path |
| `GOOGLE_SHEETS_SPREADSHEET_ID` | Spreadsheet |
| `RESEARCH_REQUESTS_SHEET` | Default `ResearchRequests` |
| `RESEARCH_RESULTS_SHEET` | Default `ResearchResults` |
| `RESEARCH_EVENTS_SHEET` | Default `ResearchEvents` |
| `REPORT_DRIVE_FOLDER_ID` | Drive root |
| `ADMIN_NOTIFICATION_EMAIL` / `GMAIL_SENDER` | Mail |
| `CLOUD_TASKS_PROJECT` / `LOCATION` / `QUEUE` / `SERVICE_ACCOUNT` | Cloud Tasks |
| `PROMPT_VERSION` / `SCHEMA_VERSION` | Provenance |
| `FEATURE_QUICK_DEPTH` / `FEATURE_EXTENDED_DEPTH` | Depth flags |
| `LOG_LEVEL` | Pino level |
| `MAX_ACTIVE_RESEARCHES_PER_SESSION` | Default `2` |

---

## 7. Research form flow

1. `GET /api/auth/session` → login if needed.
2. Form: vendor, region, categories, brands, competitors, sources, goal, initiator, depth.
3. `POST /api/research` with `idempotencyKey` → UUID + `VENDOR-YYYYMMDD-####` + enqueue.
4. Poll `GET /api/research/result/:publicToken`.
5. On failure: `POST /api/research/result/:publicToken/retry`.

Schemas: [docs/api-contracts.md](./docs/api-contracts.md).

---

## 8. Pipeline stages

| Stage | Russian label |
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

Retries: **3 attempts**, backoff **30s → 2m → 10m**. Search uses `SearchQueryBuilder`; OpenAI gets full record + sources. See [docs/research-pipeline.md](./docs/research-pipeline.md).

---

## 9. Mock mode

`MOCK_RESEARCH_API=true`:

- Mock search / analysis providers
- In-memory repository
- Mock report storage + console notifications
- Local in-process queue

Auth remains Argon2id + cookies.

---

## 10. Google setup

```bash
npm run google:oauth
npm run validate:sheet
```

Service account or OAuth refresh token; share spreadsheet + Drive folder. Docs:

- [docs/google-oauth-setup.md](./docs/google-oauth-setup.md)
- [docs/google-sheets-mapping.md](./docs/google-sheets-mapping.md)
- [docs/google-drive-structure.md](./docs/google-drive-structure.md)

Drive: `/VendorScope/{year}/{displayId}/` — **no user-facing Drive links**.

---

## 11. Perplexity / OpenAI

| Provider | Role | Input |
| --- | --- | --- |
| Perplexity | `SearchProvider` | Direction queries from `SearchQueryBuilder` |
| OpenAI | `AnalysisProvider` | Full record + classified sources → scores / recommendation |

Keys server-side only. Criteria: `config/vendor-evaluation-criteria.ts`.

---

## 12. Notifications

`NotificationService`: Gmail in production (`GMAIL_SENDER`, `ADMIN_NOTIFICATION_EMAIL`), console in mock. Point users to Vendor Scope — not Drive URLs.

---

## 13. Task queue (local vs Cloud Tasks)

| `TASK_QUEUE_PROVIDER` | Behavior |
| --- | --- |
| `local` | Delayed `fetch` to `INTERNAL_TASK_BASE_URL` + `x-internal-secret` |
| `cloud_tasks` | Google Cloud Tasks HTTP target |

Worker: `POST /api/internal/research/:id/process` → **202** accepted; idempotent processing.

---

## 14. Docker

Bind **`0.0.0.0`**, honor **`PORT`**, health `/api/health`. Compose: [infra/docker-compose/README.md](./infra/docker-compose/README.md).

---

## 15. Cloud Run

Deploy container + secrets + Cloud Tasks. See [infra/cloud-run/README.md](./infra/cloud-run/README.md) and [service.yaml.example](./infra/cloud-run/service.yaml.example).

---

## 16. Self-hosted

VM + Docker or systemd; TLS proxy. [infra/self-hosted/README.md](./infra/self-hosted/README.md).

---

## 17. API overview

| Method | Path | Auth |
| --- | --- | --- |
| `POST` | `/api/auth/login` | Access code |
| `POST` | `/api/auth/logout` | Cookie |
| `GET` | `/api/auth/session` | Cookie |
| `GET` | `/api/auth/features` | Session |
| `POST` | `/api/research` | Session |
| `GET` | `/api/research` | Session |
| `GET` | `/api/research/result/:publicToken` | Session |
| `POST` | `/api/research/result/:publicToken/retry` | Session |
| `POST` | `/api/internal/research/:id/process` | `x-internal-secret` |
| `GET` | `/api/health` | None |

Full contracts: [docs/api-contracts.md](./docs/api-contracts.md).

---

## 18. Testing

```bash
npm test
```

Vitest; mock ports for unit/integration. Strategy: [docs/testing.md](./docs/testing.md).

---

## 19. Security notes

- Argon2id `APP_ACCESS_CODE_HASH` only
- HttpOnly `vs_session`
- Login rate limit 5/15min
- `INTERNAL_TASK_SECRET` on worker
- Sanitized AppError / `failureReason`
- No secrets in the client

[docs/security.md](./docs/security.md).

---

## 20. Known limitations / roadmap

**Limitations:** shared access code; Sheets concurrency model; in-memory sessions; no end-user Drive links; Gmail may need Workspace delegation; local queue is single-process.

**Roadmap:** Postgres option; OIDC users; Playwright E2E; LLM cost guards; operator artifact UI; PDF export; webhooks.

---

## Documentation index

| Doc | Topic |
| --- | --- |
| [docs/architecture.md](./docs/architecture.md) | Layers, ports, flows |
| [docs/api-contracts.md](./docs/api-contracts.md) | HTTP schemas |
| [docs/deployment.md](./docs/deployment.md) | Docker, Cloud Run, PORT |
| [docs/google-oauth-setup.md](./docs/google-oauth-setup.md) | Google credentials |
| [docs/google-sheets-mapping.md](./docs/google-sheets-mapping.md) | Sheet columns |
| [docs/google-drive-structure.md](./docs/google-drive-structure.md) | Folder layout |
| [docs/research-pipeline.md](./docs/research-pipeline.md) | Stages & retries |
| [docs/security.md](./docs/security.md) | Auth & secrets |
| [docs/design-system.md](./docs/design-system.md) | UI tokens |
| [docs/motion-audit.md](./docs/motion-audit.md) | Motion rules |
| [docs/testing.md](./docs/testing.md) | Test strategy |
