import { requestJoke } from "./api-client";
import { createChallengeController } from "./challenge";
import { JOKE_PANEL_COPY } from "./copy";
import { getAppConfig } from "./config";
import { syncCounters } from "./counters";
import { getAppElements } from "./dom";
import { createJokeOutputController } from "./joke-output";
import { syncKoFiCta } from "./kofi";
import { createProgressMeter } from "./progress-meter";
import { createInitialAppState, resolveGenerateButtonState } from "./state";
import { createThemeController, markAppReady } from "./theme";

export async function bootstrapApp(): Promise<void> {
  const config = getAppConfig();
  const elements = getAppElements();
  const state = createInitialAppState();
  const systemThemeQuery = window.matchMedia("(prefers-color-scheme: dark)");
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  const themeController = createThemeController({
    documentElement: elements.documentElement,
    storageKey: config.themeStorageKey,
    systemThemeQuery,
    themeToggle: elements.themeToggle,
  });
  const progressMeter = createProgressMeter({
    generationMeter: elements.generationMeter,
    generationMeterFill: elements.generationMeterFill,
  });
  const jokeOutputController = createJokeOutputController({
    jokeFadeDurationMs: config.jokeFadeDurationMs,
    jokeOutput: elements.jokeOutput,
    onTypingChange: (isTyping) => {
      state.isTypingJoke = isTyping;
      syncGenerateButtonState();
    },
    reducedMotionQuery,
    typewriterDefaultDelayMs: config.typewriterDefaultDelayMs,
    typewriterPunctuationDelayMs: config.typewriterPunctuationDelayMs,
    typewriterSpaceDelayMs: config.typewriterSpaceDelayMs,
  });
  const challengeController = createChallengeController({
    challengeButton: elements.challengeButton,
    challengeStatus: elements.challengeStatus,
    getTheme: themeController.getTheme,
    mode: config.challengeMode,
    mockTurnstileToken: config.mockTurnstileToken,
    onStateChange: syncGenerateButtonState,
    turnstileSiteKey: config.turnstileSiteKey,
    turnstileSlot: elements.turnstileSlot,
  });

  syncCounters(elements, state);
  syncKoFiCta(elements, config);
  markAppReady(elements.documentElement);
  await challengeController.setup();
  syncGenerateButtonState();

  elements.generateButton.addEventListener("click", () => {
    void handleGenerateClick();
  });

  async function handleGenerateClick(): Promise<void> {
    if (!challengeController.hasSatisfiedChallenge()) {
      challengeController.showBlockedRequestMessage();
      return;
    }

    const requestId = ++state.requestSequence;
    state.totalRequestCount += 1;
    syncCounters(elements, state);

    const animationToken = await jokeOutputController.fadeOut();
    setLoadingState(true);

    try {
      const nextJoke = await requestJoke(config.jokeEndpoint, {
        previousJoke: state.lastGeneratedJoke,
        turnstileToken: challengeController.getToken(),
      });

      if (requestId !== state.requestSequence) {
        return;
      }

      setLoadingState(false);

      if (nextJoke.kind === "generated") {
        state.lastGeneratedJoke = nextJoke.joke;
        elements.jokeStatus.textContent = JOKE_PANEL_COPY.generatedStatus;
      } else {
        elements.jokeStatus.textContent = JOKE_PANEL_COPY.degradedStatus;
      }

      elements.jokePanel.dataset.kind = nextJoke.kind;
      await jokeOutputController.typewrite(nextJoke.joke, animationToken);
    } catch (error) {
      if (requestId !== state.requestSequence) {
        return;
      }

      setLoadingState(false);
      state.totalErrorCount += 1;
      syncCounters(elements, state);
      elements.jokePanel.dataset.kind = "degraded";
      elements.jokeStatus.textContent = JOKE_PANEL_COPY.requestErrorStatus;
      await jokeOutputController.typewrite(
        error instanceof Error ? error.message : JOKE_PANEL_COPY.requestErrorFallback,
        animationToken,
      );
      console.error(error);
    } finally {
      if (requestId === state.requestSequence) {
        setLoadingState(false);
        challengeController.resetAfterRequest();
      }
    }
  }

  function setLoadingState(nextIsLoading: boolean): void {
    state.isLoading = nextIsLoading;
    elements.jokePanel.dataset.state = nextIsLoading ? "loading" : "ready";
    elements.jokePanel.setAttribute("aria-busy", nextIsLoading ? "true" : "false");
    syncGenerateButtonState();

    if (nextIsLoading) {
      progressMeter.start();
      elements.jokeStatus.textContent = JOKE_PANEL_COPY.loadingStatus;
      return;
    }

    progressMeter.stop();
  }

  function syncGenerateButtonState(): void {
    const { disabled, state: buttonState } = resolveGenerateButtonState({
      hasSatisfiedChallenge: challengeController.hasSatisfiedChallenge(),
      isLoading: state.isLoading,
      isTypingJoke: state.isTypingJoke,
    });

    elements.generateButton.dataset.state = buttonState;
    elements.generateButton.disabled = disabled;
    elements.generateButton.setAttribute("aria-disabled", disabled ? "true" : "false");
  }
}
