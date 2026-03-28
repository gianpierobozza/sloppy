/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_KOFI_LABEL?: string;
  readonly VITE_KOFI_NOTE?: string;
  readonly VITE_KOFI_URL?: string;
  readonly VITE_TURNSTILE_MODE?: "mock" | "real";
  readonly VITE_TURNSTILE_SITE_KEY?: string;
}

interface TurnstileRenderOptions {
  callback?: (token: string) => void;
  "error-callback"?: () => void;
  "expired-callback"?: () => void;
  theme?: "light" | "dark" | "auto";
}

interface TurnstileApi {
  render: (
    container: string | HTMLElement,
    options: TurnstileRenderOptions & { sitekey: string },
  ) => string;
  reset: (widgetId?: string) => void;
}

interface Window {
  turnstile?: TurnstileApi;
}
