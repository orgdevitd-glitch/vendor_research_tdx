# Docker Compose

Local or small-server orchestration for Vendor Scope.

## Quick start (mock mode)

From repo root (adjust paths if your compose file lives here):

```bash
cd infra/docker-compose
cp ../../.env.example .env   # if present
# Ensure MOCK_RESEARCH_API=true and APP_ACCESS_CODE_HASH are set
docker compose up --build
```

Open `http://localhost:8080` (or mapped port). Health: `http://localhost:8080/api/health`.

## Expected compose shape

```yaml
services:
  app:
    build:
      context: ../..
      dockerfile: Dockerfile
    ports:
      - "8080:8080"
    environment:
      HOST: "0.0.0.0"
      PORT: "8080"
      MOCK_RESEARCH_API: "true"
      APP_ACCESS_CODE_HASH: "${APP_ACCESS_CODE_HASH}"
      SESSION_SECRET: "${SESSION_SECRET}"
      INTERNAL_TASK_SECRET: "${INTERNAL_TASK_SECRET}"
      INTERNAL_TASK_BASE_URL: "http://app:8080"
      TASK_QUEUE_PROVIDER: "local"
    healthcheck:
      test: ["CMD", "wget", "-qO-", "http://127.0.0.1:8080/api/health"]
      interval: 10s
      timeout: 3s
      retries: 5
```

## Production-like compose

Set `MOCK_RESEARCH_API=false` and mount Google credentials:

```yaml
    environment:
      MOCK_RESEARCH_API: "false"
      GOOGLE_APPLICATION_CREDENTIALS: "/secrets/sa.json"
      GOOGLE_SHEETS_SPREADSHEET_ID: "${GOOGLE_SHEETS_SPREADSHEET_ID}"
      REPORT_DRIVE_FOLDER_ID: "${REPORT_DRIVE_FOLDER_ID}"
      PERPLEXITY_API_KEY: "${PERPLEXITY_API_KEY}"
      OPENAI_API_KEY: "${OPENAI_API_KEY}"
      TASK_QUEUE_PROVIDER: "local"
    volumes:
      - ../../secrets/sa.json:/secrets/sa.json:ro
```

With `TASK_QUEUE_PROVIDER=local`, the API schedules delayed retries via HTTP callbacks—suitable for single-node compose. For multi-instance, use `cloud_tasks` against a reachable HTTPS URL.

## Notes

- Bind `0.0.0.0` inside the container; publish `8080:8080`.
- Do not commit `.env` or `secrets/`.
- Prefer a single `app` service serving API + static UI for MVP simplicity.

## Related

- [../../docs/deployment.md](../../docs/deployment.md)
- [../cloud-run/README.md](../cloud-run/README.md)
- [../self-hosted/README.md](../self-hosted/README.md)
