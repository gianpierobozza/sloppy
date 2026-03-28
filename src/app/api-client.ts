import type { JokeRequest, JokeResponse } from "../lib/joke-contract";

export async function requestJoke(
  endpoint: string,
  payload: JokeRequest,
): Promise<JokeResponse> {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Slop-Client": "web",
    },
    body: JSON.stringify(payload),
  });

  const rawBody = await response.text();

  if (rawBody.length > 0) {
    try {
      const parsed = JSON.parse(rawBody) as unknown;

      if (isJokeResponse(parsed)) {
        return parsed;
      }

      if (!response.ok) {
        throw new Error(getErrorMessageFromPayload(parsed, response.status));
      }
    } catch (error) {
      if (error instanceof SyntaxError && !response.ok) {
        throw new Error(`Joke request failed with status ${response.status}.`);
      }

      if (error instanceof Error) {
        throw error;
      }
    }
  }

  if (!response.ok) {
    throw new Error(`Joke request failed with status ${response.status}.`);
  }

  throw new Error("The joke API returned something structurally adventurous.");
}

function isJokeResponse(value: unknown): value is JokeResponse {
  return (
    typeof value === "object" &&
    value !== null &&
    "kind" in value &&
    "joke" in value &&
    (value.kind === "generated" || value.kind === "degraded") &&
    typeof value.joke === "string"
  );
}

function getErrorMessageFromPayload(payload: unknown, status: number): string {
  if (
    typeof payload === "object" &&
    payload !== null &&
    "error" in payload &&
    typeof payload.error === "string"
  ) {
    return payload.error;
  }

  return `Joke request failed with status ${status}.`;
}
