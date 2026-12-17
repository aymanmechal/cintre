import { useCallback, useEffect, useLayoutEffect, useMemo, useState, type ReactNode } from 'react';
import { SYSTEM_DARK_QUERY, THEME_STORAGE_KEY } from '../constants/theme';
import {
  applyThemeToDocument,
  getOppositeTheme,
  getSystemTheme,
  loadStoredTheme,
  saveTheme,
} from '../utils/theme';
import { ThemeContext } from './ThemeContext';

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const [storedTheme, setStoredTheme] = useState(() => loadStoredTheme(THEME_STORAGE_KEY));
  const [systemTheme, setSystemTheme] = useState(getSystemTheme);
  const theme = storedTheme ?? systemTheme;

  useEffect(() => {
    const query = window.matchMedia(SYSTEM_DARK_QUERY);
    const followSystem = () => setSystemTheme(getSystemTheme());
    query.addEventListener('change', followSystem);
    return () => query.removeEventListener('change', followSystem);
  }, []);

  useLayoutEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    const nextTheme = getOppositeTheme(theme);
    saveTheme(THEME_STORAGE_KEY, nextTheme);
    setStoredTheme(nextTheme);
  }, [theme]);
  const value = useMemo(() => ({ theme, toggleTheme }), [theme, toggleTheme]);

  return <ThemeContext value={value}>{children}</ThemeContext>;
}
