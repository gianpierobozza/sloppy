import {
  MemoryRateLimitStore,
  UpstashRateLimitStore,
  type RateLimitStore,
} from "../rate-limit-store.js";
import type { JokeApiEnvironment } from "./environment.js";
import { getRetryAfterHeaders, jsonJokeResponse } from "./responses.js";

const ONE_DAY_SECONDS = 24 * 60 * 60;
const memoryStore = new MemoryRateLimitStore();

export async function enforceRateLimits({
  env,
  localMode,
  visitorToken,
  clientIp,
}: {
  env: JokeApiEnvironment;
  localMode: boolean;
  visitorToken: string;
  clientIp: string;
}): Promise<Response | null> {
  const secret = getHmacSecret(env, localMode);
  const store = getRateLimitStore(env, localMode);
  const visitorDailyLimit = parseLimit(env.VISITOR_DAILY_LIMIT, 10);
  const ipDailyLimit = parseLimit(env.IP_DAILY_LIMIT, 30);
  const ipBurstLimit = parseLimit(env.IP_BURST_LIMIT, 5);
  const ipBurstWindowSeconds = parseLimit(env.IP_BURST_WINDOW_SECONDS, 60);
  const dayKey = new Date().toISOString().slice(0, 10);
  const visitorId = await hmacHex(secret, `visitor:${visitorToken}`);
  const ipHash = await hmacHex(secret, `ip:${getIpPrefix(clientIp)}:${dayKey}`);
  const visitorDaily = await store.increment(
    `joke:visitor:${dayKey}:${visitorId}`,
    ONE_DAY_SECONDS,
  );
  const ipDaily = await store.increment(`joke:ip:${dayKey}:${ipHash}`, ONE_DAY_SECONDS);
  const ipBurst = await store.increment(`joke:burst:${ipHash}`, ipBurstWindowSeconds);

  if (visitorDaily.count > visitorDailyLimit) {
    return jsonJokeResponse(
      {
        kind: "degraded",
        joke: "Your daily quota is gone; even the AI budget committee thinks 10 jokes is enough innovation for one day.",
      },
      429,
      getRetryAfterHeaders(visitorDaily.resetAt),
    );
  }

  if (ipDaily.count > ipDailyLimit) {
    return jsonJokeResponse(
      {
        kind: "degraded",
        joke: "This network has already squeezed too many jokes out of the model today, which is exactly how enterprise rollout starts.",
      },
      429,
      getRetryAfterHeaders(ipDaily.resetAt),
    );
  }

  if (ipBurst.count > ipBurstLimit) {
    return jsonJokeResponse(
      {
        kind: "degraded",
        joke: "The anti-spam shield noticed a little too much enthusiasm and converted it into governance.",
      },
      429,
      getRetryAfterHeaders(ipBurst.resetAt),
    );
  }

  return null;
}

function getRateLimitStore(env: JokeApiEnvironment, localMode: boolean): RateLimitStore {
  if (
    !localMode &&
    typeof env.UPSTASH_REDIS_REST_URL === "string" &&
    env.UPSTASH_REDIS_REST_URL.length > 0 &&
    typeof env.UPSTASH_REDIS_REST_TOKEN === "string" &&
    env.UPSTASH_REDIS_REST_TOKEN.length > 0
  ) {
    return new UpstashRateLimitStore(
      env.UPSTASH_REDIS_REST_URL,
      env.UPSTASH_REDIS_REST_TOKEN,
    );
  }

  return memoryStore;
}

function getHmacSecret(env: JokeApiEnvironment, localMode: boolean): string {
  if (typeof env.RATE_LIMIT_HMAC_SECRET === "string" && env.RATE_LIMIT_HMAC_SECRET.length > 0) {
    return env.RATE_LIMIT_HMAC_SECRET;
  }

  if (localMode) {
    return "local-dev-hmac-secret";
  }

  throw new Error("RATE_LIMIT_HMAC_SECRET is required for non-local environments.");
}

function parseLimit(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : fallback;
}

async function hmacHex(secret: string, value: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    {
      name: "HMAC",
      hash: "SHA-256",
    },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(value));

  return Array.from(new Uint8Array(signature))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function getIpPrefix(clientIp: string): string {
  if (clientIp.includes(":")) {
    return clientIp
      .split(":")
      .filter(Boolean)
      .slice(0, 4)
      .join(":");
  }

  return clientIp.split(".").slice(0, 3).join(".");
}
