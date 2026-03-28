import type { ChallengeMode, Theme } from "./state";

export interface ChallengeController {
  getToken: () => string;
  hasSatisfiedChallenge: () => boolean;
  resetAfterRequest: () => void;
  setup: () => Promise<void>;
  showBlockedRequestMessage: () => void;
}

export function createChallengeController({
  challengeButton,
  challengeStatus,
  getTheme,
  mode,
  mockTurnstileToken,
  onStateChange,
  turnstileSiteKey,
  turnstileSlot,
}: {
  challengeButton: HTMLButtonElement;
  challengeStatus: HTMLParagraphElement;
  getTheme: () => Theme;
  mode: ChallengeMode;
  mockTurnstileToken: string;
  onStateChange: () => void;
  turnstileSiteKey: string;
  turnstileSlot: HTMLDivElement;
}): ChallengeController {
  let turnstileToken = "";
  let turnstileWidgetId: string | null = null;
  let hasBoundMockHandler = false;

  return {
    getToken: () => turnstileToken,
    hasSatisfiedChallenge: () => turnstileToken.length > 0,
    resetAfterRequest,
    setup,
    showBlockedRequestMessage,
  };

  async function setup(): Promise<void> {
    if (mode === "mock") {
      challengeStatus.textContent =
        "Local mock human check is active. Click once to prove you are at least as real as a product demo.";
      challengeButton.hidden = false;
      turnstileSlot.hidden = true;
      turnstileSlot.setAttribute("aria-hidden", "true");

      if (!hasBoundMockHandler) {
        challengeButton.addEventListener("click", handleMockChallengeClick);
        hasBoundMockHandler = true;
      }

      onStateChange();
      return;
    }

    if (mode === "disabled") {
      challengeStatus.textContent =
        "Turnstile is not configured yet, so the joke button is intentionally parked.";
      challengeButton.hidden = true;
      turnstileSlot.hidden = true;
      turnstileSlot.setAttribute("aria-hidden", "true");
      onStateChange();
      return;
    }

    challengeStatus.textContent =
      "Human checkpoint loading. Even the robots insist on a little ceremony first.";
    challengeButton.hidden = true;
    turnstileSlot.hidden = false;
    turnstileSlot.setAttribute("aria-hidden", "false");

    try {
      await loadTurnstileScript();

      if (window.turnstile === undefined) {
        throw new Error("Turnstile script loaded without exposing the widget API.");
      }

      turnstileWidgetId = window.turnstile.render(turnstileSlot, {
        sitekey: turnstileSiteKey,
        theme: getTheme(),
        callback: (token) => {
          turnstileToken = token;
          challengeStatus.textContent =
            "Human checkpoint passed. The satire budget has been provisionally restored.";
          onStateChange();
        },
        "expired-callback": () => {
          turnstileToken = "";
          challengeStatus.textContent =
            "Human checkpoint expired. Please prove yourself to the machines one more time.";
          onStateChange();
        },
        "error-callback": () => {
          turnstileToken = "";
          challengeStatus.textContent =
            "Turnstile had a minor corporate moment. Refresh and try the checkpoint again.";
          onStateChange();
        },
      });
    } catch (error) {
      console.error(error);
      challengeStatus.textContent =
        "The human checkpoint failed to initialize. Refresh once or fall back to local mock mode.";
    }

    onStateChange();
  }

  function showBlockedRequestMessage(): void {
    if (mode === "mock") {
      challengeStatus.textContent =
        "Click the local mock human button before asking for another joke.";
      return;
    }

    if (mode === "disabled") {
      challengeStatus.textContent =
        "Turnstile is not configured yet, so the joke button is intentionally parked.";
      return;
    }

    challengeStatus.textContent =
      "Pass the human checkpoint before summoning more synthetic wit.";
  }

  function handleMockChallengeClick(): void {
    turnstileToken = mockTurnstileToken;
    challengeButton.disabled = true;
    challengeButton.textContent = "Human-ish Confirmed";
    challengeStatus.textContent =
      "Local mock checkpoint passed. Congratulations on being slightly more convincing than a growth deck.";
    onStateChange();
  }

  function resetAfterRequest(): void {
    if (mode !== "real" || turnstileWidgetId === null || window.turnstile === undefined) {
      return;
    }

    turnstileToken = "";
    window.turnstile.reset(turnstileWidgetId);
    challengeStatus.textContent =
      "Human checkpoint reset. Please pass it again before requesting another joke.";
    onStateChange();
  }
}

function loadTurnstileScript(): Promise<void> {
  if (window.turnstile !== undefined) {
    return Promise.resolve();
  }

  const existingScript = document.querySelector<HTMLScriptElement>(
    'script[data-turnstile="true"]',
  );

  if (existingScript !== null) {
    return new Promise((resolve, reject) => {
      existingScript.addEventListener("load", () => resolve(), { once: true });
      existingScript.addEventListener("error", () => reject(new Error("Turnstile failed to load.")), {
        once: true,
      });
    });
  }

  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.defer = true;
    script.dataset.turnstile = "true";
    script.addEventListener("load", () => resolve(), { once: true });
    script.addEventListener("error", () => reject(new Error("Turnstile failed to load.")), {
      once: true,
    });
    document.head.append(script);
  });
}
