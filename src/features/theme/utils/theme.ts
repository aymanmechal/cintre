import { SYSTEM_DARK_QUERY, Theme, THEMES } from '../constants/theme';
import { readJsonFromStorage, writeJsonToStorage } from '../../../shared/utils/storage';

function isTheme(value: unknown): value is Theme {
  return THEMES.some((theme) => theme === value);
}

/** Le thème choisi par l'utilisateur, ou `null` s'il n'a jamais choisi. */
export function loadStoredTheme(storageKey: string): Theme | null {
  const storedTheme = readJsonFromStorage(storageKey);
  return isTheme(storedTheme) ? storedTheme : null;
}

export function saveTheme(storageKey: string, theme: Theme): void {
  writeJsonToStorage(storageKey, theme);
}

export function getSystemTheme(): Theme {
  return window.matchMedia(SYSTEM_DARK_QUERY).matches ? Theme.Dark : Theme.Light;
}

export function applyThemeToDocument(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
}

export function getOppositeTheme(theme: Theme): Theme {
  return theme === Theme.Light ? Theme.Dark : Theme.Light;
}
