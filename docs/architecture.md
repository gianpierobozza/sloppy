# Architecture

Sloppy stays intentionally framework-free: one HTML shell, a small TypeScript app layer, plain CSS, and one serverless joke endpoint.

## Frontend

`src/main.ts` is the browser entrypoint. It only imports the CSS entrypoint and calls `bootstrapApp()`.

`src/app/` is split by responsibility:

- `bootstrap.ts`: orchestrates startup, request flow, and state transitions.
- `config.ts`: frontend env parsing and timing defaults.
- `dom.ts`: typed element lookup so selector ownership lives in one place.
- `theme.ts`: theme persistence, theme toggle sync, and ready-state marker.
- `challenge.ts`: mock or real Turnstile lifecycle.
- `api-client.ts`: `POST /api/joke` request handling and response parsing.
- `joke-output.ts`: fade-out and typewriter rendering.
- `progress-meter.ts`: fake random progress theater during generation.
- `counters.ts`: user-facing stat formatting.
- `kofi.ts`: optional support CTA normalization and rendering.
- `state.ts`: plain state types and generate-button derivation.
- `copy.ts`: user-facing panel copy that would otherwise clutter orchestration logic.

## Styles

`src/style.css` is only an entrypoint.

`src/styles/` is split into tokens, base styles, layout, motion, responsive rules, and per-component styles. The goal is not ultra-small files; it is keeping each file responsible for one surface so edits stop spilling across the whole page.

## Server request pipeline

`api/joke.ts` is the Vercel entrypoint and forwards to `handleJokeApiRequest()`.

`src/server/joke-api-handler.ts` now only orchestrates the request. Supporting work is split into:

- `src/server/api/request-guards.ts`: origin, client-header, and request-body parsing.
- `src/server/api/cookies.ts`: anonymous visitor cookie issuance.
- `src/server/api/local-mode.ts`: local/mock detection and mock delay helpers.
- `src/server/api/rate-limits.ts`: visitor and hashed-IP rate limiting.
- `src/server/api/responses.ts`: common JSON and retry-after responses.
- `src/server/jokes/mock-jokes.ts`: local mock joke generation.

`src/server/turnstile.ts` and `src/server/rate-limit-store.ts` remain focused lower-level utilities.

## Gemini pipeline

The Gemini integration is split into:

- `src/server/gemini/prompts.ts`: system prompt, primary/repair/strict prompts, and degraded fallback copy.
- `src/server/gemini/client.ts`: raw Gemini API request logic.
- `src/server/gemini/candidates.ts`: structured response extraction and candidate ranking.
- `src/server/gemini/types.ts`: Gemini transport types.
- `src/server/joke-generator.ts`: high-level retry and fallback orchestration.

## Validation pipeline

The public validator surface stays in `src/lib/joke-validator.ts`, but the implementation is split into:

- `src/lib/joke-validation/constants.ts`
- `src/lib/joke-validation/normalize.ts`
- `src/lib/joke-validation/validate.ts`
- `src/lib/joke-validation/score.ts`

This keeps callers stable while making the normalization, validation, and scoring logic easier to test in isolation.
