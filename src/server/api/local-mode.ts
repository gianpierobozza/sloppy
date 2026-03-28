import type { JokeApiEnvironment } from "./environment.js";

export function isLocalMode(requestUrl: URL, env: JokeApiEnvironment): boolean {
  if (env.MOCK_EXTERNAL_SERVICES === "true") {
    return true;
  }

  return requestUrl.hostname === "localhost" || requestUrl.hostname === "127.0.0.1";
}

export function getMockJokeDelayMs(env: JokeApiEnvironment): number {
  const parsedValue = Number.parseInt(env.MOCK_JOKE_DELAY_MS ?? "", 10);

  if (Number.isFinite(parsedValue) && parsedValue >= 0) {
    return parsedValue;
  }

  return 1800;
}

export function waitForMockJokeDelay(env: JokeApiEnvironment): Promise<void> {
  return wait(getMockJokeDelayMs(env));
}

function wait(durationMs: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, durationMs);
  });
}
