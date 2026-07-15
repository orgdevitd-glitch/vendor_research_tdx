# Cloud Run

Deploy Vendor Scope as a containerized service on Google Cloud Run.

## Prerequisites

- GCP project with billing
- Artifact Registry repository
- `gcloud` CLI authenticated
- Service account for runtime (Sheets/Drive/Gmail as designed) + ability to enqueue Cloud Tasks
- Secrets in Secret Manager: `APP_ACCESS_CODE_HASH`, `SESSION_SECRET`, `INTERNAL_TASK_SECRET`, API keys, optional SA JSON

## Build & push

```bash
# Example
export PROJECT_ID=your-project
export REGION=europe-west1
export IMAGE=${REGION}-docker.pkg.dev/${PROJECT_ID}/vendor-scope/vendor-scope:latest

gcloud builds submit --tag "$IMAGE" ../..
```

## Deploy

```bash
gcloud run deploy vendor-scope \
  --image "$IMAGE" \
  --region "$REGION" \
  --platform managed \
  --allow-unauthenticated \
  --port 8080 \
  --set-env-vars "MOCK_RESEARCH_API=false,TASK_QUEUE_PROVIDER=cloud_tasks,INTERNAL_TASK_BASE_URL=https://YOUR_SERVICE_URL" \
  --set-secrets "APP_ACCESS_CODE_HASH=access-code-hash:latest,SESSION_SECRET=session-secret:latest,INTERNAL_TASK_SECRET=internal-task-secret:latest,OPENAI_API_KEY=openai-key:latest,PERPLEXITY_API_KEY=perplexity-key:latest"
```

Adjust auth (`--no-allow-unauthenticated`) if you terminate auth at IAP / load balancer. The app still uses its own access-code session for users.

## service.yaml

See [service.yaml.example](./service.yaml.example). Apply with:

```bash
gcloud run services replace service.yaml --region "$REGION"
```

## Cloud Tasks

1. Create queue `vendor-scope-research` in the same region (or supported location).
2. Target URL pattern: `https://<cloud-run-url>/api/internal/research/<id>/process`
3. Add header `x-internal-secret` from Secret Manager (required by `requireInternalSecret`), optionally plus OIDC.
4. Set `CLOUD_TASKS_*` and `INTERNAL_TASK_BASE_URL` on the service.

## Health

Cloud Run startup/liveness should hit `/api/health`.

Container **must** listen on `0.0.0.0:$PORT`.

## Notes

- Prefer async Tasks so create-research HTTP stays fast.
- Raise request timeout on the **process** path if the worker runs inside the same service.
- Never bake secrets into the image.
