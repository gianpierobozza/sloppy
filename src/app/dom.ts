export interface AppElements {
  challengeButton: HTMLButtonElement;
  challengeStatus: HTMLParagraphElement;
  documentElement: HTMLElement;
  generateButton: HTMLButtonElement;
  generationMeter: HTMLDivElement;
  generationMeterFill: HTMLDivElement;
  jokeOutput: HTMLParagraphElement;
  jokePanel: HTMLElement;
  jokeStatus: HTMLParagraphElement;
  kofiLink: HTMLAnchorElement;
  kofiLinkLabel: HTMLSpanElement;
  supportNote: HTMLParagraphElement;
  themeToggle: HTMLButtonElement;
  totalErrors: HTMLParagraphElement;
  totalRequests: HTMLParagraphElement;
  turnstileSlot: HTMLDivElement;
}

export function getAppElements(root: Document = document): AppElements {
  return {
    challengeButton: getRequiredElement(root, "#mock-turnstile-button"),
    challengeStatus: getRequiredElement(root, "#challenge-status"),
    documentElement: root.documentElement,
    generateButton: getRequiredElement(root, "#generate-button"),
    generationMeter: getRequiredElement(root, "#generation-meter"),
    generationMeterFill: getRequiredElement(root, "#generation-meter-fill"),
    jokeOutput: getRequiredElement(root, "#joke-output"),
    jokePanel: getRequiredElement(root, "#joke-panel"),
    jokeStatus: getRequiredElement(root, "#joke-status"),
    kofiLink: getRequiredElement(root, "#kofi-link"),
    kofiLinkLabel: getRequiredElement(root, "#kofi-link-label"),
    supportNote: getRequiredElement(root, "#support-note"),
    themeToggle: getRequiredElement(root, "#theme-toggle"),
    totalErrors: getRequiredElement(root, "#total-errors"),
    totalRequests: getRequiredElement(root, "#total-requests"),
    turnstileSlot: getRequiredElement(root, "#turnstile-slot"),
  };
}

function getRequiredElement<T extends Element>(root: ParentNode, selector: string): T {
  const element = root.querySelector<T>(selector);

  if (element === null) {
    throw new Error(`Missing required element: ${selector}`);
  }

  return element;
}
