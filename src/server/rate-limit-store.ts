export interface RateLimitResult {
  count: number;
  resetAt: number;
}

export interface RateLimitStore {
  increment(key: string, windowSeconds: number): Promise<RateLimitResult>;
}

interface UpstashResponse {
  result?: number | string;
  error?: string;
}

export class MemoryRateLimitStore implements RateLimitStore {
  private readonly counters = new Map<
    string,
    {
      count: number;
      resetAt: number;
    }
  >();

  async increment(key: string, windowSeconds: number): Promise<RateLimitResult> {
    const now = Date.now();
    const existing = this.counters.get(key);

    if (existing === undefined || existing.resetAt <= now) {
      const resetAt = now + windowSeconds * 1000;
      const next = {
        count: 1,
        resetAt,
      };

      this.counters.set(key, next);
      return next;
    }

    existing.count += 1;
    return existing;
  }
}

export class UpstashRateLimitStore implements RateLimitStore {
  constructor(
    private readonly restUrl: string,
    private readonly restToken: string,
    private readonly fetchImpl: typeof fetch = fetch,
  ) {}

  async increment(key: string, windowSeconds: number): Promise<RateLimitResult> {
    const count = await this.execNumberCommand(["INCR", key]);

    if (count === 1) {
      await this.execNumberCommand(["EXPIRE", key, String(windowSeconds)]);
    }

    const ttl = await this.execNumberCommand(["TTL", key]);
    const effectiveTtl = ttl > 0 ? ttl : windowSeconds;

    return {
      count,
      resetAt: Date.now() + effectiveTtl * 1000,
    };
  }

  private async execNumberCommand(command: string[]): Promise<number> {
    const response = await this.fetchImpl(`${this.restUrl}/${command.join("/")}`, {
      headers: {
        Authorization: `Bearer ${this.restToken}`,
      },
    });

    const payload = (await response.json()) as UpstashResponse;

    if (!response.ok || payload.error !== undefined) {
      throw new Error(payload.error ?? "Upstash rate limit request failed.");
    }

    return Number(payload.result ?? 0);
  }
}
