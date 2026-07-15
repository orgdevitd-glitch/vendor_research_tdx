# Testing

Testing strategy for Vendor Scope MVP: fast unit tests around pure logic, integration tests around HTTP + adapters, and backend pipeline tests with mocks.

---

## Goals

- Prove auth, validation, and AppError mapping without Google/LLM credentials.
- Prove pipeline stage order, checkpoints, retries, and idempotency with mock providers.
- Keep CI runnable with `MOCK_RESEARCH_API=true` (default).

---

## Layers

### Unit tests

| Area | Examples |
| --- | --- |
| `SearchQueryBuilder` | Vendor fields → compact query; omits empty; stable ordering |
| Score normalization | Clamp 1–5; averages |
| Display id formatting | `VENDOR-YYYYMMDD-####` |
| AppError mapping | Provider throw → sanitized code/message |
| Argon2 verify wrapper | Correct / incorrect code (use test hashes) |
| Retry delay schedule | 30s / 2m / 10m selection by attempt |

No network. Pure functions and small classes.

### Integration tests (API)

Spin Express (or supertest) with mock adapters injected:

| Flow | Assertions |
| --- | --- |
| Login success / failure | Cookie set; 401 on bad code; 429 after 5/15min (fake clock or low limit in test env) |
| Session gate | `POST /api/research` without cookie → 401 |
| Create research | `201` + uuid + displayId + publicToken; repository row exists |
| Get result | Status progression with fake queue flush |
| Retry | Failed → queued; conflict when processing |
| Internal process | Rejects bad secret; completes with mocks |
| Health | `200` `{ ok: true }` |

### Backend / pipeline tests

Drive the orchestrator directly or via internal route:

| Case | Expectation |
| --- | --- |
| Happy path | search → analysis → report → notify → `completed` |
| Search fail then succeed | Checkpoint resume; attempt/backoff recorded |
| Analysis fail ×3 | `failed`; search artifact retained |
| Duplicate process delivery | Second call noop; single result row |
| Late notify failure | Results preserved per pipeline rules |
| Mock vs interface | Same orchestrator works with mock `SearchProvider` / `AnalysisProvider` |

---

## What mocks cover

| Interface | Mock behavior |
| --- | --- |
| `SearchProvider` | Returns fixture JSON; optional `failTimes(n)` for retry tests |
| `AnalysisProvider` | Returns fixed scores 1–5 + summary; optional failures |
| `ResearchRepository` | In-memory maps for requests/results/events |
| `ReportStorage` | Temp dir or in-memory file ids |
| `NotificationService` | Records sent messages in array |
| `TaskQueue` | Immediate or deferred `setTimeout` in tests; flush helper |
| `AuthService` | Real Argon2 against test hash **or** stub session store |

Mocks should implement the **same interfaces** as production adapters so tests validate dependency inversion ([architecture.md](./architecture.md)).

---

## Frontend tests (lightweight MVP)

| Type | Scope |
| --- | --- |
| Component | ScoreBar renders value; stage labels Russian |
| Form validation | Required fields; disabled submit |
| MSW / mocked fetch | Login gate; polling result statuses |

Prefer testing library over brittle screenshot suites for MVP.

---

## Running tests

```bash
npm test                 # unit + integration
npm run test:unit
npm run test:integration
npm run test:coverage    # optional
```

CI env:

```env
MOCK_RESEARCH_API=true
APP_ACCESS_CODE_HASH=<test hash>
SESSION_SECRET=test-session-secret-min16
INTERNAL_TASK_SECRET=test-internal-secret
TASK_QUEUE_PROVIDER=local
INTERNAL_TASK_BASE_URL=http://127.0.0.1:3001
```

Never use production secrets in CI.

---

## Manual smoke (mock)

1. Start app with mock mode.
2. Login with local access code.
3. Submit research form.
4. Observe stage labels advance.
5. Result shows scores; no Drive URLs.
6. Health check OK.

## Manual smoke (production adapters)

Only with dedicated sandbox spreadsheet/folder and API keys:

1. `MOCK_RESEARCH_API=false`
2. One end-to-end research
3. Verify Sheets rows + Drive files + email

---

## Out of scope (MVP)

- Full browser E2E in CI (optional later: Playwright)
- Load testing Sheets quotas
- Chaos testing Cloud Tasks

---

## Related

- [architecture.md](./architecture.md)
- [research-pipeline.md](./research-pipeline.md)
- [api-contracts.md](./api-contracts.md)
- [security.md](./security.md)
