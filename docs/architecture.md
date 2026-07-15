# Architecture

Vendor Scope is a **Premium Research Workspace** for preliminary vendor assessment (*Предварительная оценка вендоров*). The MVP stores research state in Google Sheets, produces reports in Google Drive, searches with Perplexity, and analyzes with OpenAI.

## Goals

- Thin, auditable storage without a dedicated database for the MVP
- Clear dependency inversion so Google / Perplexity / OpenAI can be mocked locally
- Safe concurrent research submissions via UUID keys and append-only Sheets patterns
- Session-gated access with a shared access code (no multi-user accounts in MVP)

---

## High-level layers

```
┌─────────────────────────────────────────────────────────────┐
│  Presentation (React + TypeScript)                          │
│  Research form · Result view · Session gate · Design system  │
└────────────────────────────┬────────────────────────────────┘
                             │ HTTPS + session cookie
┌────────────────────────────▼────────────────────────────────┐
│  API (Express)                                              │
│  Auth · Research routes · Internal worker · Health · Errors  │
└────────────────────────────┬────────────────────────────────┘
                             │ depends on interfaces (ports)
┌────────────────────────────▼────────────────────────────────┐
│  Application / Pipeline                                     │
│  Orchestrator · SearchQueryBuilder · Checkpoints · Retry     │
└──┬──────────┬──────────┬──────────┬──────────┬──────────────┘
   │          │          │          │          │
   ▼          ▼          ▼          ▼          ▼
 Sheets    Drive     Perplexity   OpenAI    Queue / Notify
 (repo)   (reports)  (search)   (analysis) (tasks / Gmail)
```

| Layer | Responsibility |
| --- | --- |
| **Web** | UI only. Never holds API keys, service-account credentials, or access-code plaintext. |
| **API** | Auth, validation, AppError mapping, cookie sessions, rate limits, enqueue. |
| **Application** | Research pipeline stages, idempotency, retries, checkpoint writes. |
| **Adapters** | Google Sheets/Drive/Docs/Gmail, Perplexity, OpenAI, Cloud Tasks / local queue. |
| **Storage** | Sheets rows + Drive artifacts under `/VendorScope/{year}/{displayId}/`. |

---

## Dependency inversion (ports)

All infrastructure is behind interfaces. Production and mock adapters implement the same contracts.

### `SearchProvider`

External web / vendor search (Perplexity in production).

```ts
interface SearchProvider {
  search(query: string, options?: SearchOptions): Promise<SearchResult>;
}
```

- **Production:** Perplexity API client
- **Mock:** Deterministic fixture JSON (`search.json`-shaped)

### `AnalysisProvider`

Structured scoring and narrative analysis (OpenAI in production).

```ts
interface AnalysisProvider {
  analyze(input: AnalysisInput): Promise<AnalysisResult>;
}
```

- **Production:** OpenAI chat/completions with structured output
- **Mock:** Fixed scores and Russian/English narrative templates

> Pipeline note: Perplexity receives a **built search query** (`SearchQueryBuilder`). OpenAI receives **full research context** (form fields + search payload), not the raw query alone. See [research-pipeline.md](./research-pipeline.md).

### `ResearchRepository`

Persistent research request/result/event state (Google Sheets in production).

```ts
interface ResearchRepository {
  createRequest(input: CreateResearchInput): Promise<ResearchRequest>;
  getByPublicToken(token: string): Promise<ResearchRecord | null>;
  getById(id: string): Promise<ResearchRecord | null>;
  updateStatus(id: string, status: ResearchStatus, patch?: StatusPatch): Promise<void>;
  saveResult(id: string, result: ResearchResultPayload): Promise<void>;
  appendEvent(id: string, event: ResearchEvent): Promise<void>;
}
```

- **Production:** Sheets adapter with column maps (see [google-sheets-mapping.md](./google-sheets-mapping.md))
- **Mock:** In-memory map or local JSON store

### `TaskQueue`

Async processing of research jobs.

```ts
interface TaskQueue {
  enqueueProcessResearch(researchId: string, delaySeconds?: number): Promise<void>;
}
```

- **Production:** Google Cloud Tasks → `POST /api/internal/research/:id/process`
- **Local (`TASK_QUEUE_PROVIDER=local`):** Delayed HTTP `fetch` to `INTERNAL_TASK_BASE_URL` + internal secret
- **Cloud Tasks (`TASK_QUEUE_PROVIDER=cloud_tasks`):** HTTP target to the process route

### `ReportStorage`

Persist search/analysis artifacts and the human-readable report Doc.

```ts
interface ReportStorage {
  ensureResearchFolder(displayId: string, year: number): Promise<FolderRef>;
  writeSearchJson(folderId: string, data: unknown): Promise<FileRef>;
  writeAnalysisJson(folderId: string, data: unknown): Promise<FileRef>;
  writeReportDoc(folderId: string, content: ReportDocContent): Promise<FileRef>;
}
```

- **Production:** Google Drive + Docs under `REPORT_DRIVE_FOLDER_ID`
- **Mock:** Local `tmp/reports/{displayId}/` or no-op with stub IDs

### `NotificationService`

Email delivery when research completes or fails terminally.

```ts
interface NotificationService {
  notifyCompleted(research: ResearchRecord): Promise<void>;
  notifyFailed(research: ResearchRecord, reason: string): Promise<void>;
}
```

- **Production:** Gmail API (service account / domain-wide or OAuth desktop credentials)
- **Mock:** Console log / file sink

### `AuthService`

Shared access-code verification and session issuance.

```ts
interface AuthService {
  verifyAccessCode(code: string): Promise<boolean>;
  createSession(): Promise<Session>;
  getSession(sessionId: string): Promise<Session | null>;
  destroySession(sessionId: string): Promise<void>;
}
```

- Access codes are verified with **Argon2id** against `APP_ACCESS_CODE_HASH` (never plaintext `123` in env or code).
- Sessions are opaque IDs in **HttpOnly** cookies (`vs_session`). See [security.md](./security.md).

---

## Request flow (happy path)

```
User
  → Web (login with access code)
  → Backend POST /api/auth/login  (sets session cookie)
  → Web POST /api/research        (form payload)
  → Backend validates + AuthService session check
  → ResearchRepository.createRequest  (Sheets: requests row, UUID + displayId)
  → TaskQueue.enqueueProcessResearch
  → Worker POST /api/internal/research/:id/process  (INTERNAL_TASK_SECRET)
  → ResearchRepository load + claim / checkpoint
  → SearchProvider (Perplexity) ← SearchQueryBuilder(query)
  → ReportStorage.writeSearchJson
  → AnalysisProvider (OpenAI) ← full context
  → ReportStorage.writeAnalysisJson + writeReportDoc
  → ResearchRepository.saveResult + status=completed
  → NotificationService (Gmail)
  → User polls / opens GET /api/research/result/:publicToken
```

Sheets are the system of record for status; Drive holds artifacts. The UI never receives raw Drive folder URLs for end users (reports are summarized via API / emailed). See [google-drive-structure.md](./google-drive-structure.md).

---

## Mock vs production modes

Controlled primarily by `MOCK_RESEARCH_API` (default **`true`** for local).

| Concern | Mock (`MOCK_RESEARCH_API=true`) | Production |
| --- | --- | --- |
| Search | Fixture `SearchProvider` | Perplexity |
| Analysis | Fixture `AnalysisProvider` | OpenAI |
| Repository | In-memory / local mock Sheets | Google Sheets |
| Reports | Local stubs or skip Drive writes | Drive + Docs |
| Notifications | Log sink | Gmail |
| Queue | In-process delayed invoke | Cloud Tasks |
| Auth | Still Argon2id + cookies | Same |

Mock mode is for local UX and pipeline shape testing without Google or LLM credentials. You can mix modes later (e.g. real Sheets + mock LLMs) by selecting adapters per interface; MVP documents the global mock flag.

---

## Session auth

1. User submits access code → `POST /api/auth/login`.
2. Server verifies against Argon2id hash (`APP_ACCESS_CODE_HASH`).
3. On success, sets `vs_session` as **HttpOnly**, `Secure` when `COOKIE_SECURE`/production, `SameSite=Lax`, path `/`.
4. Protected routes require a valid session (`GET /api/auth/session`, `POST /api/research`, etc.).
5. `POST /api/auth/logout` destroys the server-side session and clears the cookie.
6. Login is rate-limited: **5 attempts / 15 minutes** per IP (`RATE_LIMIT_*`).

Internal worker routes use header `x-internal-secret: INTERNAL_TASK_SECRET`, **not** the user session cookie.

---

## Concurrent safety

MVP concurrency model assumes multiple users may submit research at the same time.

| Risk | Mitigation |
| --- | --- |
| Duplicate row / ID collision | UUID v4 primary key per request; `displayId` generated as `VENDOR-YYYYMMDD-####` with sheet-scoped daily sequence or atomic counter pattern |
| Lost updates on status | Append-only **events** sheet; status column updates are last-write-wins with stage checkpoints; worker claims via status transition (`queued` → `processing`) |
| Double processing | Idempotent worker: if status already `completed` / past stage checkpoint, skip or resume from last checkpoint |
| Sheets append races | Prefer append APIs; never rewrite entire sheet; use UUID lookups rather than row index as identity |
| Queue duplicates | Cloud Tasks name / dedupe keys keyed by `researchId` + attempt where supported; handler still idempotent |

Details: [google-sheets-mapping.md](./google-sheets-mapping.md), [research-pipeline.md](./research-pipeline.md).

---

## Runtime topology

### Local

- Vite (or equivalent) React app → Express API (same origin via proxy, or CORS with credentials)
- Local queue when `TASK_QUEUE_PROVIDER=local` (typical with mock mode)

### Docker / Compose

- Single container (API serves static UI) or `web` + `api` services
- Health: `GET /api/health`

### Cloud Run

- One service listening on `PORT` / `0.0.0.0`
- Cloud Tasks HTTP target = internal process route
- Secrets via Secret Manager / env

See [deployment.md](./deployment.md) and `infra/*/README.md`.

---

## Related docs

- [api-contracts.md](./api-contracts.md) — routes and schemas
- [research-pipeline.md](./research-pipeline.md) — stages, retries, idempotency
- [security.md](./security.md) — auth, secrets, AppError
- [google-sheets-mapping.md](./google-sheets-mapping.md) — storage schema
- [google-drive-structure.md](./google-drive-structure.md) — report layout
