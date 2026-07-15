# Google Sheets Mapping

MVP persistence uses one spreadsheet and three worksheets. Tab names come from env.

| Environment variable | Default | Purpose |
| --- | --- | --- |
| `GOOGLE_SHEETS_SPREADSHEET_ID` | _(required in prod)_ | Spreadsheet id |
| `RESEARCH_REQUESTS_SHEET` | `ResearchRequests` | Request + status + checkpoints spine |
| `RESEARCH_RESULTS_SHEET` | `ResearchResults` | Appended result snapshots |
| `RESEARCH_EVENTS_SHEET` | `ResearchEvents` | Append-only audit events |

Identity:

- **Primary key:** `id` = UUID v4 (never rely on row index as identity).
- **Display id:** `displayId` = `VENDOR-YYYYMMDD-####` via `generateDisplayId` + `nextDisplaySequence`.
- **Public poll token:** `publicToken` (high-entropy base64url).

Validate expected headers conceptually with:

```bash
npm run validate:sheet
```

Canonical request columns are defined in `server/repositories/GoogleSheetsResearchRepository.ts` as `REQUEST_COLUMNS`.

---

## Status values

| Status | Label | Notes |
| --- | --- | --- |
| `queued` | В очереди | Waiting for worker |
| `processing` | В обработке | Pipeline running |
| `review_required` | Требуется проверка | Reserved / soft-fail path |
| `completed` | Завершено | Terminal success |
| `failed` | Ошибка | Terminal failure (retryable via API) |
| `cancelled` | Отменено | Reserved |

Stage field uses pipeline stage keys (see [research-pipeline.md](./research-pipeline.md)).

---

## `ResearchRequests` columns (`REQUEST_COLUMNS`)

Header row 1. One row per research. Adapters should prefer header names; order below matches the repository.

| # | Key | Type | Notes |
| --- | --- | --- | --- |
| A | `id` | UUID | Primary key |
| B | `displayId` | string | `VENDOR-YYYYMMDD-####` |
| C | `publicToken` | string | Result poll token |
| D | `sessionId` | string | Creating session |
| E | `idempotencyKey` | string | Per-session create dedupe |
| F | `status` | string | See status table |
| G | `stage` | string | Pipeline stage |
| H | `vendorName` | string | |
| I | `officialWebsite` | string | |
| J | `country` | string | |
| K | `analysisRegion` | string | |
| L | `categories` | string | Pipe-joined `a \| b` |
| M | `knownBrands` | string | Pipe-joined |
| N | `knownCompetitors` | string | Pipe-joined |
| O | `prioritySources` | string | Pipe-joined URLs |
| P | `researchGoal` | string | |
| Q | `additionalContext` | string | |
| R | `initiatorName` | string | |
| S | `initiatorEmail` | string | |
| T | `depth` | string | `standard` / `quick` / `extended` |
| U | `resultJson` | string | Latest result JSON (optional denorm) |
| V | `failureReason` | string | Sanitized |
| W | `checkpointsJson` | string | CheckpointState JSON |
| X | `createdAt` | ISO-8601 | |
| Y | `updatedAt` | ISO-8601 | |
| Z | `completedAt` | ISO-8601 | Empty until done |

List fields are stored as `value1 | value2` (see `joinList` / `splitList`).

### Bootstrap header line

```text
id	displayId	publicToken	sessionId	idempotencyKey	status	stage	vendorName	officialWebsite	country	analysisRegion	categories	knownBrands	knownCompetitors	prioritySources	researchGoal	additionalContext	initiatorName	initiatorEmail	depth	resultJson	failureReason	checkpointsJson	createdAt	updatedAt	completedAt
```

---

## `ResearchResults` columns

Implementation currently **appends** snapshots (not strict upsert):

| Column | Content |
| --- | --- |
| A | `researchId` (`id`) |
| B | `displayId` |
| C | `status` |
| D | `result` JSON string |
| E | `updatedAt` |

Recommended documented headers for operators:

```text
researchId	displayId	status	resultJson	updatedAt
```

Multiple rows per research may exist over retries; the request row `resultJson` / API view is authoritative for the SPA.

---

## `ResearchEvents` columns

**Append-only.** Current writer layout:

| Column | Content |
| --- | --- |
| A | `researchId` |
| B | `event` (e.g. `created`, `status_updated`, `result_saved`) |
| C | `payloadJson` |
| D | `timestamp` ISO-8601 |

```text
researchId	event	payloadJson	timestamp
```

Never rewrite historical event rows.

---

## Display ID format

```text
VENDOR-YYYYMMDD-####
```

Example: `VENDOR-20260714-0007`

Sequence from `ResearchRepository.nextDisplaySequence(date)` (scan today’s `displayId` values / counter). UUID `id` remains authoritative if display ids ever need regeneration.

---

## Concurrent append safety

| Operation | Approach |
| --- | --- |
| Create | `values.append` new request row |
| Events / results | Always append |
| Status / checkpoints | Find row by `id`, `values.update` that range |
| Worker claim | Status → `processing`; in-process `processing` Set + checkpoint flags |
| Create dedupe | `idempotencyKey` + `sessionId` |
| Double enqueue | Checkpoints skip completed stages; terminal statuses noop |

Sheets is not ACID — design for idempotent workers and UUID identity.

---

## Related

- [architecture.md](./architecture.md)
- [google-drive-structure.md](./google-drive-structure.md)
- [research-pipeline.md](./research-pipeline.md)
- `npm run validate:sheet`
