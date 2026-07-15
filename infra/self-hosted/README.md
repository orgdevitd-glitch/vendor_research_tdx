# Self-hosted

Run Vendor Scope on your own VM or bare metal (Docker or Node directly).

## Option A — Docker

```bash
docker build -t vendor-scope:latest /opt/vendor-scope
docker run -d --name vendor-scope --restart unless-stopped \
  -p 127.0.0.1:8080:8080 \
  --env-file /etc/vendor-scope.env \
  -v /etc/vendor-scope/sa.json:/secrets/sa.json:ro \
  vendor-scope:latest
```

Put a reverse proxy (Caddy/nginx) in front with TLS → `127.0.0.1:8080`.

## Option B — systemd + Node

1. Install Node LTS.
2. Build: `npm ci && npm run build`.
3. Env file `/etc/vendor-scope.env` (mode `0600`).
4. Example unit:

```ini
[Unit]
Description=Vendor Scope
After=network.target

[Service]
Type=simple
User=vendor-scope
WorkingDirectory=/opt/vendor-scope
EnvironmentFile=/etc/vendor-scope.env
ExecStart=/usr/bin/node dist/server.js
Restart=on-failure
RestartSec=5

[Install]
WantedBy=multi-user.target
```

Ensure `HOST=0.0.0.0` or `127.0.0.1` if only the proxy needs access; `PORT=8080`.

## Environment

Minimum:

```env
NODE_ENV=production
PORT=8080
HOST=0.0.0.0
MOCK_RESEARCH_API=false
APP_ACCESS_CODE_HASH=...
SESSION_SECRET=...
INTERNAL_TASK_SECRET=...
INTERNAL_TASK_BASE_URL=https://vendor-scope.example.com
COOKIE_SECURE=true
GOOGLE_APPLICATION_CREDENTIALS=/etc/vendor-scope/sa.json
GOOGLE_SHEETS_SPREADSHEET_ID=...
REPORT_DRIVE_FOLDER_ID=...
PERPLEXITY_API_KEY=...
OPENAI_API_KEY=...
TASK_QUEUE_PROVIDER=local
```

See [../../docs/deployment.md](../../docs/deployment.md) and root README for the full list.

## Task queue on a single node

`TASK_QUEUE_PROVIDER=local` keeps retries in the Node process. **Requirements:**

- Process stays up (systemd `Restart=`)
- Only one active instance, or accept duplicate-processing reliance on idempotency

For HA / multi-node, use Cloud Tasks (or another external queue) targeting your public HTTPS process URL with `INTERNAL_TASK_SECRET`.

## Health & proxy

- Proxy health check: `GET /api/health`
- Forward `X-Forwarded-Proto` / `X-Forwarded-For` so Secure cookies and rate limits behave

## Updates

```bash
cd /opt/vendor-scope
git pull
npm ci && npm run build
sudo systemctl restart vendor-scope
```

Or pull a new image tag and recreate the container.

## Security checklist

- [ ] Firewall only 80/443 public
- [ ] Env file not world-readable
- [ ] SA JSON not in git
- [ ] Access code is strong; hash only in env
- [ ] `MOCK_RESEARCH_API=false` in production

## Related

- [../../docs/security.md](../../docs/security.md)
- [../../docs/google-oauth-setup.md](../../docs/google-oauth-setup.md)
- [../docker-compose/README.md](../docker-compose/README.md)
