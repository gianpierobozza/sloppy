import { handleJokeApiRequest } from "../src/server/joke-api-handler";

export default async function handler(request: Request): Promise<Response> {
  return handleJokeApiRequest(request, {
    ALLOWED_ORIGINS: process.env.ALLOWED_ORIGINS,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
    IP_BURST_LIMIT: process.env.IP_BURST_LIMIT,
    IP_BURST_WINDOW_SECONDS: process.env.IP_BURST_WINDOW_SECONDS,
    IP_DAILY_LIMIT: process.env.IP_DAILY_LIMIT,
    MOCK_JOKE_DELAY_MS: process.env.MOCK_JOKE_DELAY_MS,
    MOCK_EXTERNAL_SERVICES: process.env.MOCK_EXTERNAL_SERVICES,
    RATE_LIMIT_HMAC_SECRET: process.env.RATE_LIMIT_HMAC_SECRET,
    TURNSTILE_SECRET_KEY: process.env.TURNSTILE_SECRET_KEY,
    UPSTASH_REDIS_REST_TOKEN: process.env.UPSTASH_REDIS_REST_TOKEN,
    UPSTASH_REDIS_REST_URL: process.env.UPSTASH_REDIS_REST_URL,
    VISITOR_DAILY_LIMIT: process.env.VISITOR_DAILY_LIMIT,
  });
}
