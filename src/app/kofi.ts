export function syncKoFiCta(
  elements: {
    kofiLink: HTMLAnchorElement;
    kofiLinkLabel: HTMLSpanElement;
    supportNote: HTMLParagraphElement;
  },
  config: {
    koFiLabel: string;
    koFiNote: string;
    koFiUrl: string | undefined;
  },
): void {
  const normalizedUrl = normalizeExternalUrl(config.koFiUrl);

  if (normalizedUrl === null) {
    elements.kofiLink.hidden = true;
    elements.supportNote.hidden = true;
    return;
  }

  elements.kofiLink.hidden = false;
  elements.kofiLink.href = normalizedUrl;
  elements.kofiLinkLabel.textContent = config.koFiLabel;
  elements.kofiLink.setAttribute("aria-label", `${config.koFiLabel} (opens in a new tab)`);
  elements.supportNote.hidden = false;
  elements.supportNote.textContent = config.koFiNote;
}

function normalizeExternalUrl(value: string | undefined): string | null {
  if (value === undefined) {
    return null;
  }

  const trimmed = value.trim();

  if (trimmed.length === 0) {
    return null;
  }

  try {
    const normalizedValue = /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;
    const url = new URL(normalizedValue);

    if (url.protocol !== "https:" && url.protocol !== "http:") {
      return null;
    }

    return url.toString();
  } catch {
    return null;
  }
}
