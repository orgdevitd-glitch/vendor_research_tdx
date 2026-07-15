# Deployment

Vendor Scope runs as a Node.js API (Express) plus a Vite React client. In production, build both and serve the UI from the API (or a CDN) while the API listens on **`0.0.0.0:$PORT`**.

Default local API port: **`3001`** (`PORT` in `.env.example`). Cloud Run still injects `PORT`.

---

## Principles

1. Bind `0.0.0.0` in containers (not `127.0.0.1` only).
2. Honor `PORT` from the environment.
3. Health: `GET /api/health`.
4. Secrets via env / Secret Manager — never bake into the image.
5. Local default: `MOCK_RESEARCH_API=true`.

---

## Environment setup

Copy `.env.example` → `.env`.

### Minimal local (mock)

```env
NODE_ENV=development
PORT=3001
APP_URL=http://localhost:5173
MOCK_RESEARCH_API=true
APP_ACCESS_CODE_HASH=$argon2id$...
SESSION_SECRET=long-random-string-min-16
INTERNAL_TASK_SECRET=long-random-string
INTERNAL_TASK_BASE_URL=http://localhost:3001
TASK_QUEUE_PROVIDER=local
```

```bash
npm run auth:hash -- "your-access-code"
```

### Production essentials

```env
NODE_ENV=production
PORT=8080
MOCK_RESEARCH_API=false
COOKIE_SECURE=true
APP_ACCESS_CODE_HASH=...
SESSION_SECRET=...
INTERNAL_TASK_SECRET=...
INTERNAL_TASK_BASE_URL=https://your-service.example
TASK_QUEUE_PROVIDER=cloud_tasks

GOOGLE_APPLICATION_CREDENTIALS=/secrets/sa.json
# or GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET / GOOGLE_REFRESH_TOKEN
GOOGLE_SHEETS_SPREADSHEET_ID=...
REPORT_DRIVE_FOLDER_ID=...
RESEARCH_REQUESTS_SHEET=ResearchRequests
RESEARCH_RESULTS_SHEET=ResearchResults
RESEARCH_EVENTS_SHEET=ResearchEvents

PERPLEXITY_API_KEY=...
OPENAI_API_KEY=...
OPENAI_MODEL=gpt-4o-2024-08-06

CLOUD_TASKS_PROJECT=...
CLOUD_TASKS_LOCATION=...
CLOUD_TASKS_QUEUE=vendor-scope-research
CLOUD_TASKS_SERVICE_ACCOUNT=...
ADMIN_NOTIFICATION_EMAIL=...
GMAIL_SENDER=...
```

Full list: root [README.md](../README.md) § Environment variables and `.env.example`.

---

## Docker

```bash
docker build -t vendor-scope:local .
docker run --rm -p 8080:8080 \
  -e PORT=8080 \
  -e MOCK_RESEARCH_API=true \
  -e APP_ACCESS_CODE_HASH="$APP_ACCESS_CODE_HASH" \
  -e SESSION_SECRET="$SESSION_SECRET" \
  -e INTERNAL_TASK_SECRET="$INTERNAL_TASK_SECRET" \
  -e INTERNAL_TASK_BASE_URL=http://127.0.0.1:8080 \
  vendor-scope:local
```

Healthcheck: `GET http://127.0.0.1:$PORT/api/health`.

See [infra/docker-compose/README.md](../infra/docker-compose/README.md).

---

## Docker Compose

```bash
cd infra/docker-compose
docker compose up --build
```

Mount Google SA JSON read-only when not in mock mode.

---

## Google Cloud Run

1. Build/push image to Artifact Registry.
2. Deploy with `--port` matching container listen port; Cloud Run sets `PORT`.
3. Wire Secret Manager → `APP_ACCESS_CODE_HASH`, `SESSION_SECRET`, `INTERNAL_TASK_SECRET`, API keys.
4. `TASK_QUEUE_PROVIDER=cloud_tasks`; set `INTERNAL_TASK_BASE_URL` to the service URL.
5. Cloud Tasks POSTs to `/api/internal/research/<id>/process` with `x-internal-secret`.

Manifests: [infra/cloud-run/README.md](../infra/cloud-run/README.md), [service.yaml.example](../infra/cloud-run/service.yaml.example).

### Checklist

- [ ] Listens on `0.0.0.0:$PORT`
- [ ] `/api/health` returns 200 without auth
- [ ] `MOCK_RESEARCH_API=false`
- [ ] Secrets not in image
- [ ] Request timeout compatible with async Tasks (process route returns `202` quickly)

---

## Self-hosted

See [infra/self-hosted/README.md](../infra/self-hosted/README.md). Use `TASK_QUEUE_PROVIDER=local` on a single long-lived Node process, or Cloud Tasks against a public HTTPS URL.

---

## PORT and bind address

| Variable | Purpose |
| --- | --- |
| `PORT` | TCP port (3001 local default; Cloud Run injected) |
| Bind | Must be reachable externally in containers → **`0.0.0.0`** |

Incorrect bind to localhost-only causes Cloud Run / Docker health failures.

---

## Related

- [architecture.md](./architecture.md)
- [security.md](./security.md)
- [google-oauth-setup.md](./google-oauth-setup.md)
