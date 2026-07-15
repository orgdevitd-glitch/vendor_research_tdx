# Research Pipeline

Orchestration from queued request → search → analysis → Drive artifacts → Sheets result → notification.

Implemented primarily in `server/orchestrator/ResearchPipeline.ts` with checkpoints on `ResearchRecord.checkpoints`.

---

## Stages (Russian labels)

Order from `STAGE_ORDER` / `RESEARCH_STAGE_LABELS`:

| Order | Stage key | Russian label | Work |
| --- | --- | --- | --- |
| 0 | `request_received` | Заявка принята | Row created; task enqueued (`status=queued`) |
| 1 | `search_prepared` | Подготовка поиска | `SearchQueryBuilder` builds direction queries |
| 2 | `searching` | Поиск источников | `SearchProvider` (Perplexity / mock) |
| 3 | `sources_normalized` | Обработка источников | Normalize → classify → dedupe |
| 4 | `analyzing` | Анализ | `AnalysisProvider` (OpenAI / mock) with **full context** |
| 5 | `validating` | Проверка результата | `AnalysisValidator` |
| 6 | `storing_artifacts` | Сохранение материалов | `search.json` / `analysis.json` on Drive |
| 7 | `generating_report` | Формирование отчёта | Google Doc report |
| 8 | `writing_result` | Запись результата | Sheets result + request update |
| 9 | `notifying` | Уведомление | Gmail / console |
| 10 | `completed` | Готово | Terminal (`status=completed`) |

While running, `status` is typically `processing` (or `queued` before claim). UI shows `statusLabel` + `stageLabel`.

---

## Checkpoints

Durable flags on the request row (`checkpointsJson`), for example:

- `searchPrepared`, `searching`, `sourcesNormalized`
- `analyzing`, `validating`
- `storingArtifacts`, `generatingReport`, `writingResult`, `notifying`
- Artifacts: `searchArtifact`, `normalizedSources`, `analysisArtifact`, `reportDocId`, `reportConfirmed`
- Retry: `attempt`, `lastError`

After each successful step the worker updates checkpoints + stage and appends events.

---

## SearchQueryBuilder vs OpenAI context

| Consumer | Input | Rationale |
| --- | --- | --- |
| **Perplexity / `SearchProvider`** | Array of `{ direction, query }` from **`SearchQueryBuilder`** (vendor, region, categories, brands, competitors, site, goal — compact) | Better search precision; never dump full form / secrets |
| **OpenAI / `AnalysisProvider`** | `{ record, sources }` — full research record fields + classified sources | Scoring needs complete evidence |

Directions are capped between `SEARCH_DIRECTIONS_MIN` (6) and `SEARCH_DIRECTIONS_MAX` (10).

---

## Retry policy

From `ResearchRetryPolicy` + `RETRY_DELAYS_MS` / `MAX_PIPELINE_ATTEMPTS`:

| Parameter | Value |
| --- | --- |
| Max attempts | **3** |
| Backoff | **30s → 2m → 10m** (`30000`, `120000`, `600000` ms) |

Non-retryable examples: `VALIDATION_ERROR`, `*_MISCONFIGURED`, `UNAUTHORIZED`, `FORBIDDEN`, `ANALYSIS_VALIDATION_FAILED`.

Retries scheduled via `TaskQueue.enqueueProcessResearch(task, delayMs)`.

---

## Idempotency

| Situation | Behavior |
| --- | --- |
| Status `completed` / `cancelled` | Noop |
| Duplicate in-process run | `processing` Set skips |
| Checkpoint already true | Stage skipped; reuse artifacts |
| Create with same `idempotencyKey` | Return existing public view |
| Internal `202` redelivery | Safe due to checkpoints |

---

## Late-stage failure behavior

| Failed area | Preserve | Notes |
| --- | --- | --- |
| Search | Prior events only | Retry from search |
| Analysis / validate | Search artifacts + normalized sources | Resume mid-pipeline |
| Drive / report | Analysis result when already validated | Reuse `reportDocId` when set |
| Notify | Result + Doc | Prefer not wiping scores; mark failed only if pipeline throws before completion |

Manual retry (`POST .../retry`) is allowed only from `failed`; increments checkpoint `attempt` and re-queues.

---

## Related

- [architecture.md](./architecture.md)
- [api-contracts.md](./api-contracts.md)
- [google-sheets-mapping.md](./google-sheets-mapping.md)
- [google-drive-structure.md](./google-drive-structure.md)
- `config/vendor-evaluation-criteria.ts` — score dimensions
