# Security

Security baseline for Vendor Scope MVP: shared access code, HttpOnly sessions, secret hygiene, sanitized errors.

---

## Access code (Argon2id)

- Users authenticate with a shared **access code**, not per-user passwords.
- Store only **`APP_ACCESS_CODE_HASH`** (Argon2id) in the environment (see `.env.example`).
- **Never** store or commit plaintext codes such as `123`.
- **Never** put the plaintext code in frontend env (`VITE_*`).
- Generate hashes:

```bash
npm run auth:hash -- "your-strong-access-code"
```

`AccessCodeAuthService` verifies with Argon2id. Rotate by setting a new hash and restarting (existing sessions remain until TTL unless you invalidate the session store).

---

## Session cookies

| Property | Requirement |
| --- | --- |
| Name | `vs_session` |
| HttpOnly | **Required** |
| Secure | `COOKIE_SECURE` or production HTTPS |
| SameSite | `Lax` |
| Value | Opaque session id — **not** the access code |
| TTL | `SESSION_TTL_HOURS` (default 8) |
| Store | In-memory session store (MVP) |

---

## Rate limiting

| Endpoint | Limit |
| --- | --- |
| `POST /api/auth/login` | **`RATE_LIMIT_MAX_ATTEMPTS` / `RATE_LIMIT_WINDOW_MS`** — default **5 / 15 minutes** |

On exceed: `429` + `RATE_LIMITED`.

Additional abuse control: **`MAX_ACTIVE_RESEARCHES_PER_SESSION`** (default 2) → `429` `ACTIVE_LIMIT`.

---

## Internal task secret

`POST /api/internal/research/:id/process` requires:

```http
x-internal-secret: <INTERNAL_TASK_SECRET>
```

Compared with **timing-safe** equality (`requireInternalSecret`). Must be long, random, distinct from `SESSION_SECRET`. Never ship to the frontend.

---

## No secrets in the frontend

Forbidden in client bundles:

- Plaintext access codes / `APP_ACCESS_CODE_HASH`
- `SESSION_SECRET`, `INTERNAL_TASK_SECRET`
- `PERPLEXITY_API_KEY`, `OPENAI_API_KEY`
- Google credentials / `GOOGLE_REFRESH_TOKEN`

Frontend only calls `/api/*` with credentials (cookies).

---

## AppError sanitization

Server `AppError` + HTTP envelope:

- No stack traces in production responses
- No raw Perplexity/OpenAI/Google payloads in `message`
- Failed research exposes a **safe** `failureReason` to the client
- Full errors logged server-side (Pino) with `requestId`

---

## Transport

- TLS at Cloud Run / reverse proxy in production
- Prefer same-origin static hosting to simplify cookies
- Do not enable wildcard CORS with credentials

---

## Data handling

- Sheets + Drive hold confidential vendor research — share only with runtime identity / operators
- API public views do **not** include Drive links
- `publicToken` is high-entropy (`PUBLIC_TOKEN_BYTES`)

---

## Mock mode in production

`MOCK_RESEARCH_API` defaults to `true` for local. Do not run production with mock providers unless explicitly intended for a demo environment.

---

## Related

- [api-contracts.md](./api-contracts.md)
- [architecture.md](./architecture.md)
- [deployment.md](./deployment.md)
