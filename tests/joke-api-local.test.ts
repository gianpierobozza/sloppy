import type { JokeResponse } from "../src/lib/joke-contract.js";
import { handleJokeApiRequest } from "../src/server/joke-api-handler.js";

const env = {
  ALLOWED_ORIGINS: "http://localhost:5173",
  GEMINI_API_KEY: undefined,
  IP_BURST_LIMIT: "10",
  IP_BURST_WINDOW_SECONDS: "60",
  IP_DAILY_LIMIT: "10",
  MOCK_EXTERNAL_SERVICES: "true",
  MOCK_JOKE_DELAY_MS: "0",
  RATE_LIMIT_HMAC_SECRET: "local-test-secret",
  TURNSTILE_SECRET_KEY: undefined,
  UPSTASH_REDIS_REST_TOKEN: undefined,
  UPSTASH_REDIS_REST_URL: undefined,
  VISITOR_DAILY_LIMIT: "2",
};

const firstResponse = await handleJokeApiRequest(createRequest("mock-turnstile-pass"), env);
assert(firstResponse.status === 200, "first request should succeed");

const firstPayload = (await firstResponse.json()) as JokeResponse;
assert(firstPayload.kind === "generated", "first request should generate a joke");

const setCookie = firstResponse.headers.get("set-cookie");
assert(
  typeof setCookie === "string" && setCookie.length > 0,
  "first request should mint a visitor cookie",
);

const secondResponse = await handleJokeApiRequest(
  createRequest("mock-turnstile-pass", setCookie ?? undefined),
  env,
);
assert(secondResponse.status === 200, "second request should still succeed");

const thirdResponse = await handleJokeApiRequest(
  createRequest("mock-turnstile-pass", setCookie ?? undefined),
  env,
);
assert(thirdResponse.status === 429, "third request should hit the daily visitor cap");

const thirdPayload = (await thirdResponse.json()) as JokeResponse;
assert(thirdPayload.kind === "degraded", "rate-limited response should stay on-brand");

const blockedResponse = await handleJokeApiRequest(createRequest(""), env);
assert(blockedResponse.status === 403, "missing mock turnstile token should be blocked");

console.log("joke-api-local tests passed");

function createRequest(turnstileToken: string, cookie?: string): Request {
  const headers = new Headers({
    "Content-Type": "application/json",
    Origin: "http://localhost:5173",
    "Sec-Fetch-Site": "same-origin",
    "X-Forwarded-For": "127.0.0.1",
    "X-Slop-Client": "web",
  });

  if (cookie !== undefined && cookie.length > 0) {
    headers.set("Cookie", cookie);
  }

  return new Request("http://localhost:5173/api/joke", {
    method: "POST",
    headers,
    body: JSON.stringify({
      previousJoke: "",
      turnstileToken,
    }),
  });
}

function assert(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(message);
  }
}
