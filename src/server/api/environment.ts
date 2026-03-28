export interface JokeApiEnvironment {
  ALLOWED_ORIGINS: string | undefined;
  GEMINI_API_KEY: string | undefined;
  IP_BURST_LIMIT: string | undefined;
  IP_BURST_WINDOW_SECONDS: string | undefined;
  IP_DAILY_LIMIT: string | undefined;
  MOCK_JOKE_DELAY_MS: string | undefined;
  MOCK_EXTERNAL_SERVICES: string | undefined;
  RATE_LIMIT_HMAC_SECRET: string | undefined;
  TURNSTILE_SECRET_KEY: string | undefined;
  UPSTASH_REDIS_REST_TOKEN: string | undefined;
  UPSTASH_REDIS_REST_URL: string | undefined;
  VISITOR_DAILY_LIMIT: string | undefined;
}
