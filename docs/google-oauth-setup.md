# Google OAuth & Service Account Setup

Vendor Scope uses Google APIs for **Sheets** (storage), **Drive/Docs** (reports), and **Gmail** (notifications). Prefer a **service account** on Cloud Run; use **OAuth refresh token** for local/bootstrap (especially Gmail on non-Workspace accounts).

---

## Required scopes

As used by adapters / `scripts/google-oauth-setup.ts`:

| API | Scope |
| --- | --- |
| Sheets | `https://www.googleapis.com/auth/spreadsheets` |
| Drive (app-created files) | `https://www.googleapis.com/auth/drive.file` |
| Docs | `https://www.googleapis.com/auth/documents` |
| Gmail send | `https://www.googleapis.com/auth/gmail.send` |

Share the spreadsheet and `REPORT_DRIVE_FOLDER_ID` with the runtime identity (SA email or OAuth user).

---

## Option A — Service account (production)

1. GCP project → enable Sheets, Drive, Docs, Gmail APIs.
2. Create service account → download JSON key (gitignored).
3. Set `GOOGLE_APPLICATION_CREDENTIALS=/path/to/sa.json`.
4. Share spreadsheet (Editor) + Drive root folder with the SA email.
5. Set:

```env
GOOGLE_SHEETS_SPREADSHEET_ID=...
REPORT_DRIVE_FOLDER_ID=...
RESEARCH_REQUESTS_SHEET=ResearchRequests
RESEARCH_RESULTS_SHEET=ResearchResults
RESEARCH_EVENTS_SHEET=ResearchEvents
```

6. Gmail: Workspace **domain-wide delegation** and `GMAIL_SENDER` / `ADMIN_NOTIFICATION_EMAIL`, or use Option B for mail.

Auth helper: `server/integrations/google-drive/auth.ts` (`getGoogleAuth(scopes)`).

---

## Option B — OAuth client + refresh token

### Console

1. OAuth consent screen.
2. OAuth client (Web application recommended by the setup script) with redirect e.g. `http://localhost:3001/oauth2callback`.
3. Set in `.env`:

```env
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
GOOGLE_REFRESH_TOKEN=...
```

### Script: `scripts/google-oauth-setup.ts`

```bash
npm run google:oauth
```

Prints required scopes and setup steps. When `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` are set, confirms credentials (interactive browser exchange may be completed via OAuth Playground or an extended local flow). Store the refresh token as **`GOOGLE_REFRESH_TOKEN`**.

Optional: `GOOGLE_OAUTH_REDIRECT_URI` (default `http://localhost:3001/oauth2callback`).

---

## Spreadsheet & Drive bootstrap

1. Create spreadsheet with three tabs named per `RESEARCH_*_SHEET`.
2. Paste headers from [google-sheets-mapping.md](./google-sheets-mapping.md).
3. Create Drive folder (e.g. `VendorScope`) → copy id → `REPORT_DRIVE_FOLDER_ID`.
4. `npm run validate:sheet` for conceptual header check.

Layout: [google-drive-structure.md](./google-drive-structure.md).

---

## Verification

- [ ] Sheets read/write on all three tabs
- [ ] Drive creates `/ {year} / {displayId} /`
- [ ] Doc + JSON artifacts appear
- [ ] Gmail test send (if enabled)
- [ ] `MOCK_RESEARCH_API=false` smoke research completes

---

## Related

- [google-sheets-mapping.md](./google-sheets-mapping.md)
- [google-drive-structure.md](./google-drive-structure.md)
- [security.md](./security.md)
- [deployment.md](./deployment.md)
