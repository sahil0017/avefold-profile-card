/**
 * Theme state service.
 * Encapsulates localStorage, prefers-color-scheme, DOM attribute sync, and subscribers.
 */

const STORAGE_KEY = "profile-card-theme";
const VALID_THEMES = new Set(["light", "dark"]);

const listeners = new Set();
let currentTheme = "light";

function readStoredTheme() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return VALID_THEMES.has(saved) ? saved : null;
  } catch {
    return null;
  }
}

function writeStoredTheme(theme) {
  try {
    window.localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Ignore storage errors (e.g. private browsing / restricted storage)
  }
}

function getSystemTheme() {
  if (
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  ) {
    return "dark";
  }
  return "light";
}

function applyThemeToDocument(theme) {
  document.documentElement.setAttribute("data-theme", theme);
}

function notify() {
  listeners.forEach((listener) => listener(currentTheme));
}

export function getTheme() {
  return currentTheme;
}

export function setTheme(nextTheme, { persist = true } = {}) {
  if (!VALID_THEMES.has(nextTheme)) return currentTheme;
  currentTheme = nextTheme;
  applyThemeToDocument(currentTheme);
  if (persist) {
    writeStoredTheme(currentTheme);
  }
  notify();
  return currentTheme;
}

export function toggleTheme() {
  return setTheme(currentTheme === "dark" ? "light" : "dark", { persist: true });
}

export function subscribeTheme(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function initTheme() {
  const docTheme = document.documentElement.getAttribute("data-theme");
  const stored = readStoredTheme();
  currentTheme = stored || (VALID_THEMES.has(docTheme) ? docTheme : getSystemTheme());
  applyThemeToDocument(currentTheme);

  // Follow OS theme changes only when the user hasn't explicitly chosen a theme
  if (window.matchMedia) {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleMediaChange = (event) => {
      if (!readStoredTheme()) {
        setTheme(event.matches ? "dark" : "light", { persist: false });
      }
    };
    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", handleMediaChange);
    } else if (typeof mediaQuery.addListener === "function") {
      mediaQuery.addListener(handleMediaChange);
    }
  }

  return currentTheme;
}
