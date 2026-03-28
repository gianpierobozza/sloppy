export type Theme = "light" | "dark";
export type ChallengeMode = "mock" | "real" | "disabled";
export type GenerateButtonState = "ready" | "challenge-blocked" | "loading";

export interface AppState {
  isLoading: boolean;
  isTypingJoke: boolean;
  lastGeneratedJoke: string;
  requestSequence: number;
  totalRequestCount: number;
  totalErrorCount: number;
}

export function createInitialAppState(): AppState {
  return {
    isLoading: false,
    isTypingJoke: false,
    lastGeneratedJoke: "",
    requestSequence: 0,
    totalRequestCount: 0,
    totalErrorCount: 0,
  };
}

export function resolveGenerateButtonState({
  isLoading,
  isTypingJoke,
  hasSatisfiedChallenge,
}: {
  isLoading: boolean;
  isTypingJoke: boolean;
  hasSatisfiedChallenge: boolean;
}): {
  state: GenerateButtonState;
  disabled: boolean;
} {
  const state: GenerateButtonState = isLoading
    ? "loading"
    : hasSatisfiedChallenge
      ? "ready"
      : "challenge-blocked";

  return {
    state,
    disabled: state !== "ready" || isTypingJoke,
  };
}
