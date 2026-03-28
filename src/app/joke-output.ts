export interface JokeOutputController {
  fadeOut: () => Promise<number>;
  typewrite: (text: string, animationToken: number) => Promise<void>;
}

export function createJokeOutputController({
  jokeFadeDurationMs,
  jokeOutput,
  onTypingChange,
  reducedMotionQuery,
  typewriterDefaultDelayMs,
  typewriterPunctuationDelayMs,
  typewriterSpaceDelayMs,
}: {
  jokeFadeDurationMs: number;
  jokeOutput: HTMLParagraphElement;
  onTypingChange: (isTyping: boolean) => void;
  reducedMotionQuery: MediaQueryList;
  typewriterDefaultDelayMs: number;
  typewriterPunctuationDelayMs: number;
  typewriterSpaceDelayMs: number;
}): JokeOutputController {
  let animationSequence = 0;
  let isTyping = false;

  jokeOutput.dataset.typing = "false";

  return {
    fadeOut,
    typewrite,
  };

  async function fadeOut(): Promise<number> {
    const animationToken = nextAnimationToken();
    stopTyping();

    if (reducedMotionQuery.matches || jokeOutput.textContent?.length === 0) {
      clearFade();
      jokeOutput.textContent = "";
      return animationToken;
    }

    jokeOutput.classList.add("joke--fading");
    await wait(jokeFadeDurationMs);

    if (animationToken !== animationSequence) {
      return animationToken;
    }

    jokeOutput.textContent = "";
    clearFade();

    return animationToken;
  }

  async function typewrite(text: string, animationToken: number): Promise<void> {
    stopTyping();
    clearFade();

    if (reducedMotionQuery.matches) {
      jokeOutput.textContent = text;
      return;
    }

    setTyping(true);
    jokeOutput.textContent = "";

    for (const character of text) {
      if (animationToken !== animationSequence) {
        return;
      }

      jokeOutput.textContent += character;
      await wait(getCharacterDelay(character));
    }

    if (animationToken === animationSequence) {
      stopTyping();
    }
  }

  function nextAnimationToken(): number {
    animationSequence += 1;
    return animationSequence;
  }

  function stopTyping(): void {
    setTyping(false);
  }

  function setTyping(nextIsTyping: boolean): void {
    if (isTyping === nextIsTyping) {
      jokeOutput.dataset.typing = nextIsTyping ? "true" : "false";
      return;
    }

    isTyping = nextIsTyping;
    jokeOutput.dataset.typing = nextIsTyping ? "true" : "false";
    onTypingChange(nextIsTyping);
  }

  function clearFade(): void {
    jokeOutput.classList.remove("joke--fading");
  }

  function getCharacterDelay(character: string): number {
    if (character === " ") {
      return typewriterSpaceDelayMs;
    }

    if (/[.!?,:;]/.test(character)) {
      return typewriterPunctuationDelayMs;
    }

    return typewriterDefaultDelayMs;
  }
}

function wait(durationMs: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, durationMs);
  });
}
