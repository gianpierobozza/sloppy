export type JokeKind = "generated" | "degraded";

export interface JokeRequest {
  previousJoke?: string;
  turnstileToken?: string;
}

export interface JokeResponse {
  kind: JokeKind;
  joke: string;
}
