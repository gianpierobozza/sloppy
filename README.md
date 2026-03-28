# Sloppy

Minimal single-page website that generates one live AI joke at a time about AI slop, big-tech theater, and startup magical thinking.

## Stack

- Vite
- Vanilla TypeScript in strict mode
- Plain CSS split into maintainable modules
- Vercel Functions
- Gemini `gemini-2.5-flash` called server-side with a secret API key
- Cloudflare Turnstile for the human checkpoint
- Anonymous rate limiting with a signed visitor cookie plus a hashed IP-prefix guard
- Optional Ko-fi support CTA configured entirely from frontend env vars

## Architecture

- Frontend bootstrap lives in `src/main.ts`, which only imports styles and starts `src/app/bootstrap.ts`.
- `src/app/` holds focused browser modules for DOM wiring, theme handling, challenge flow, API requests, counters, Ko-fi CTA state, typewriter output, and the fake progress meter.
- `src/style.css` is now only the CSS entrypoint; the actual styles live in `src/styles/` split by layout and component responsibility.
- `src/server/joke-api-handler.ts` stays the public API orchestrator, while request guards, cookie handling, local mode, responses, and rate limiting live under `src/server/api/`.
- Gemini integration is split between `src/server/gemini/` prompt building, raw API calls, and candidate extraction.
- Joke normalization, validation, and scoring now live under `src/lib/joke-validation/`, with `src/lib/joke-validator.ts` kept as the stable facade.

A slightly fuller walkthrough lives in `docs/architecture.md`.

## Local development

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local`.
3. Leave `MOCK_EXTERNAL_SERVICES=true` and `VITE_TURNSTILE_MODE=mock` in place for no-account local development.
4. Run the frontend shell with `npm run dev`.
5. Run validator and server coverage with `npm run test`.
6. Build the project with `npm run build`.

In local development, Vite mounts the same `/api/joke` flow through a dev middleware. With the default mock env values:

- Gemini is simulated locally.
- Turnstile is replaced by a tiny mock button in the UI.
- Rate limiting uses an in-memory store.

So you can test the page, the quota behavior, and the challenge flow without creating any external accounts.

For real provider testing later, switch these values:

- `MOCK_EXTERNAL_SERVICES=false`
- `GEMINI_API_KEY=...`
- `TURNSTILE_SECRET_KEY=...`
- `VITE_TURNSTILE_SITE_KEY=...`
- `UPSTASH_REDIS_REST_URL=...`
- `UPSTASH_REDIS_REST_TOKEN=...`

Optional support CTA config:

- `VITE_KOFI_URL=https://ko-fi.com/yourname`
- `VITE_KOFI_LABEL=...`
- `VITE_KOFI_NOTE=...`

## Deployment

Deploy this repo to Vercel.

Required environment variables:

- `GEMINI_API_KEY`
- `TURNSTILE_SECRET_KEY`
- `VITE_TURNSTILE_SITE_KEY`
- `RATE_LIMIT_HMAC_SECRET`

Optional but recommended for durable rate limiting:

- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`

The included `vercel.json` points Vercel at the Vite build output in `dist/`, while `api/joke.ts` handles live joke generation.

## Quality guardrails

The server route asks Gemini for structured JSON, validates the returned joke, retries with a repair pass if the first draft is malformed, and falls back to an on-brand degraded joke when all attempts fail.

## Abuse guardrails

The API currently enforces:

- same-origin/browser-style request checks
- Turnstile verification
- `10 jokes / 24h` by anonymous visitor cookie by default
- a second daily guard using `hmac(secret, ip_prefix + day)`
- a short burst limit on the hashed IP-derived key

## GitHub Pages later

The frontend is now cleaner to extract to a static host later, but the current joke API remains server-side. If you eventually move the shell to GitHub Pages, it will still need a separate backend for `/api/joke`.
