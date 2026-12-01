// Keep in sync with the inline script in index.html (theme-init.test.ts runs it).
export const THEME_STORAGE_KEY = 'theme';

export type Theme = 'light' | 'dark';

function isTheme(value: unknown): value is Theme {
  return value === 'light' || value === 'dark';
}

function readStoredTheme(): Theme | null {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    return isTheme(stored) ? stored : null;
  } catch {
    // Expected when storage is blocked (privacy settings, sandboxed iframes).
    return null;
  }
}

/** The saved choice, otherwise the system setting. */
export function getInitialTheme(): Theme {
  return (
    readStoredTheme() ??
    (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark')
  );
}

export function saveTheme(theme: Theme): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Expected when storage is blocked: the choice lasts for this visit only.
  }
}

export function applyTheme(theme: Theme): void {
  document.documentElement.setAttribute('data-theme', theme);
}
