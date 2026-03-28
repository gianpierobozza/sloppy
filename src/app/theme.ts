import type { Theme } from "./state";

export interface ThemeController {
  getTheme: () => Theme;
}

export function createThemeController({
  documentElement,
  storageKey,
  systemThemeQuery,
  themeToggle,
}: {
  documentElement: HTMLElement;
  storageKey: string;
  systemThemeQuery: MediaQueryList;
  themeToggle: HTMLButtonElement;
}): ThemeController {
  let activeTheme = getPreferredTheme(storageKey, systemThemeQuery);

  applyTheme(documentElement, activeTheme);
  syncThemeToggle(themeToggle, activeTheme);

  themeToggle.addEventListener("click", () => {
    const nextTheme: Theme = activeTheme === "dark" ? "light" : "dark";

    activeTheme = nextTheme;
    persistTheme(storageKey, nextTheme);
    applyTheme(documentElement, nextTheme);
    syncThemeToggle(themeToggle, nextTheme);
  });

  systemThemeQuery.addEventListener("change", (event) => {
    if (readStoredTheme(storageKey) !== null) {
      return;
    }

    activeTheme = event.matches ? "dark" : "light";
    applyTheme(documentElement, activeTheme);
    syncThemeToggle(themeToggle, activeTheme);
  });

  return {
    getTheme: () => activeTheme,
  };
}

export function markAppReady(documentElement: HTMLElement): void {
  documentElement.dataset.appReady = "true";
}

function readStoredTheme(storageKey: string): Theme | null {
  const value = window.localStorage.getItem(storageKey);

  return value === "light" || value === "dark" ? value : null;
}

function persistTheme(storageKey: string, theme: Theme): void {
  window.localStorage.setItem(storageKey, theme);
}

function getPreferredTheme(storageKey: string, systemThemeQuery: MediaQueryList): Theme {
  return readStoredTheme(storageKey) ?? (systemThemeQuery.matches ? "dark" : "light");
}

function applyTheme(documentElement: HTMLElement, theme: Theme): void {
  documentElement.dataset.theme = theme;
  documentElement.style.colorScheme = theme;
}

function syncThemeToggle(themeToggle: HTMLButtonElement, theme: Theme): void {
  const nextMode = theme === "dark" ? "light" : "dark";

  themeToggle.dataset.theme = theme;
  themeToggle.setAttribute("aria-label", `Switch to ${nextMode} mode`);
  themeToggle.title = `Switch to ${nextMode} mode`;
}
