export type ThemePreference = "light" | "dark" | "system";

const THEME_STORAGE_KEY = "city-light-theme";

export const themeBootstrapScript = `(() => {
  const key = "${THEME_STORAGE_KEY}";
  let preference = "light";

  try {
    const saved = window.localStorage.getItem(key);
    if (saved === "light" || saved === "dark" || saved === "system") {
      preference = saved;
    }
  } catch {
    preference = "light";
  }

  const resolved =
    preference === "system"
      ? window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light"
      : preference;
  const root = document.documentElement;
  root.dataset.theme = resolved;
  root.dataset.themePreference = preference;
  root.classList.toggle("dark", resolved === "dark");
  root.style.colorScheme = resolved;
})();`;

let currentPreference: ThemePreference = "light";
let initialized = false;
let systemThemeQuery: MediaQueryList | null = null;
const listeners = new Set<() => void>();

function isThemePreference(value: string | null): value is ThemePreference {
  return value === "light" || value === "dark" || value === "system";
}

function applyTheme() {
  if (typeof document === "undefined") {
    return;
  }

  const resolvedTheme =
    currentPreference === "system"
      ? systemThemeQuery?.matches
        ? "dark"
        : "light"
      : currentPreference;

  const root = document.documentElement;
  root.dataset.theme = resolvedTheme;
  root.dataset.themePreference = currentPreference;
  root.classList.toggle("dark", resolvedTheme === "dark");
  root.style.colorScheme = resolvedTheme;
}

function handleSystemThemeChange() {
  if (currentPreference === "system") {
    applyTheme();
  }
}

function initializeTheme() {
  if (initialized || typeof window === "undefined") {
    return;
  }

  initialized = true;

  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    currentPreference = isThemePreference(saved) ? saved : "light";
  } catch {
    currentPreference = "light";
  }

  systemThemeQuery = window.matchMedia("(prefers-color-scheme: dark)");
  systemThemeQuery.addEventListener("change", handleSystemThemeChange);
  applyTheme();
}

export function subscribeToTheme(listener: () => void) {
  initializeTheme();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getThemePreference() {
  return currentPreference;
}

export function getServerThemePreference(): ThemePreference {
  return "light";
}

export function setThemePreference(preference: ThemePreference) {
  initializeTheme();
  currentPreference = preference;
  applyTheme();

  let storageError: unknown;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, preference);
  } catch (error) {
    storageError = error;
  }

  listeners.forEach((listener) => listener());

  if (storageError) {
    throw new Error("Theme changed, but this browser could not save the preference.");
  }
}
