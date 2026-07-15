# Google Drive Structure

Research artifacts live under a dedicated Drive folder tree. End users **do not** receive Drive links in the MVP UI; reports are summarized via the API and optionally emailed.

---

## Root configuration

| Env | Description |
| --- | --- |
| `REPORT_DRIVE_FOLDER_ID` | Folder id of the `VendorScope` root (or equivalent). All years/jobs are created beneath this folder. |

Share this folder with the runtime Google identity (service account or OAuth user). See [google-oauth-setup.md](./google-oauth-setup.md).

---

## Folder layout

```text
/VendorScope                          ← REPORT_DRIVE_FOLDER_ID
  /2026
    /VENDOR-20260714-0007
      search.json
      analysis.json
      Report — VENDOR-20260714-0007    ← Google Doc
    /VENDOR-20260714-0008
      ...
  /2027
    ...
```

| Segment | Rule |
| --- | --- |
| `VendorScope` | Stable product root; id pinned in env |
| `{year}` | Four-digit year from request `createdAt` (timezone documented in code; prefer UTC) |
| `{displayId}` | Exact `VENDOR-YYYYMMDD-####` from Sheets |

Create year and displayId folders **idempotently** (find-by-name under parent, create if missing).

---

## Files per research

| File | Writer | Contents |
| --- | --- | --- |
| `search.json` | After SearchProvider | Raw / normalized Perplexity (or mock) search payload, query used, timestamps |
| `analysis.json` | After AnalysisProvider | Structured scores, findings, model metadata (no API keys) |
| Google Doc report | After analysis (reporting stage) | Human-readable Russian/bilingual report for internal operators |

Drive file ids are stored on the request row (`searchFileId`, `analysisFileId`, `reportDocId`, `driveFolderId`) for resume/idempotency—not exposed to the SPA.

---

## Naming

- JSON files: fixed names `search.json`, `analysis.json` (overwrite or version via new revision; prefer update-in-place for idempotent retries).
- Doc title: `Report — {displayId}` or `Отчёт — {displayId}`.
- Avoid putting vendor PII in folder names beyond what `displayId` / vendor name policy allows; MVP uses `displayId` only in the path.

---

## No user-facing Drive links

Product rules:

1. `GET /api/research/result/:publicToken` returns scores, summary, findings—**not** `https://drive.google.com/...` URLs.
2. Email notifications may say that the report is ready **inside Vendor Scope**, or attach/export later; MVP should not require users to open Drive.
3. Operator/admin tooling (future) may use Drive; out of MVP scope.

This keeps IAM simple: only the service identity needs Drive access; buyers use the gated web app.

---

## Permissions model

| Actor | Access |
| --- | --- |
| Runtime SA / OAuth | Create/read/write under `REPORT_DRIVE_FOLDER_ID` |
| End user | None on Drive |
| Human operator | Optional manual share of root folder for debugging |

Do not make research folders “anyone with the link”.

---

## Failure and partial trees

- If search succeeds but analysis fails, `search.json` may exist; retry resumes and reuses or overwrites per [research-pipeline.md](./research-pipeline.md).
- Late-stage failure after Doc creation: keep artifacts; mark Sheets `failed`; retry may skip recreation when file ids present.
- Orphan folders (created then process crash) are acceptable; periodic cleanup is a roadmap item.

---

## Mock mode

When `MOCK_RESEARCH_API=true`, adapters may:

- Write under `tmp/reports/{year}/{displayId}/`, or
- Skip filesystem writes and synthesize fake file ids

Behavior should still populate repository fields so the UI `reportReady` flag can be tested.

---

## Related

- [google-sheets-mapping.md](./google-sheets-mapping.md)
- [research-pipeline.md](./research-pipeline.md)
- [api-contracts.md](./api-contracts.md)
