import type { ChallengeMode } from "./state";

export interface AppConfig {
  challengeMode: ChallengeMode;
  jokeEndpoint: string;
  jokeFadeDurationMs: number;
  koFiLabel: string;
  koFiNote: string;
  koFiUrl: string | undefined;
  mockTurnstileToken: string;
  themeStorageKey: string;
  turnstileSiteKey: string;
  typewriterDefaultDelayMs: number;
  typewriterPunctuationDelayMs: number;
  typewriterSpaceDelayMs: number;
}

const THEME_STORAGE_KEY = "sloppy-theme";
const MOCK_TURNSTILE_TOKEN = "mock-turnstile-pass";
const JOKE_FADE_DURATION_MS = 220;
const TYPEWRITER_DEFAULT_DELAY_MS = 20;
const TYPEWRITER_SPACE_DELAY_MS = 0;
const TYPEWRITER_PUNCTUATION_DELAY_MS = 90;

export function getAppConfig(): AppConfig {
  const turnstileSiteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY?.trim() ?? "";

  return {
    challengeMode: resolveChallengeMode(turnstileSiteKey),
    jokeEndpoint: "/api/joke",
    jokeFadeDurationMs: JOKE_FADE_DURATION_MS,
    koFiLabel: import.meta.env.VITE_KOFI_LABEL?.trim() || "Buy me a Ko-fi",
    koFiNote:
      import.meta.env.VITE_KOFI_NOTE?.trim() ||
      "Fund the ongoing mockery of AI certainty.",
    koFiUrl: import.meta.env.VITE_KOFI_URL,
    mockTurnstileToken: MOCK_TURNSTILE_TOKEN,
    themeStorageKey: THEME_STORAGE_KEY,
    turnstileSiteKey,
    typewriterDefaultDelayMs: TYPEWRITER_DEFAULT_DELAY_MS,
    typewriterPunctuationDelayMs: TYPEWRITER_PUNCTUATION_DELAY_MS,
    typewriterSpaceDelayMs: TYPEWRITER_SPACE_DELAY_MS,
  };
}

function resolveChallengeMode(turnstileSiteKey: string): ChallengeMode {
  if (import.meta.env.VITE_TURNSTILE_MODE === "mock") {
    return "mock";
  }

  if (turnstileSiteKey.length > 0) {
    return "real";
  }

  return import.meta.env.DEV ? "mock" : "disabled";
}
