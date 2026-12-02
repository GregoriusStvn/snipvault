import { useCallback, useEffect, useRef, useState } from 'react';
import type { ThemeMode } from '../types/snippet';
import { loadTheme, saveTheme, THEME_KEY } from '../utils/storage';

export interface UseThemeReturn {
  theme: ThemeMode;
  toggleTheme: () => ThemeMode;
  setTheme: (theme: ThemeMode) => void;
}

function applyThemeToDocument(theme: ThemeMode): void {
  if (typeof document === 'undefined') return;

  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark');
  root.dataset.theme = theme;
  root.style.colorScheme = theme;

  const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');
  if (colorSchemeMeta) {
    colorSchemeMeta.setAttribute('content', theme);
  }
}

/**
 * Manage Dark/Light theme state, DOM synchronization, localStorage persistence,
 * and cross-tab storage synchronization.
 */
export function useTheme(): UseThemeReturn {
  const [theme, setThemeState] = useState<ThemeMode>(() => loadTheme());
  const themeRef = useRef<ThemeMode>(theme);

  const setTheme = useCallback((nextTheme: ThemeMode) => {
    themeRef.current = nextTheme;
    setThemeState(nextTheme);
  }, []);

  const toggleTheme = useCallback((): ThemeMode => {
    const nextTheme: ThemeMode = themeRef.current === 'dark' ? 'light' : 'dark';
    themeRef.current = nextTheme;
    setThemeState(nextTheme);
    return nextTheme;
  }, []);

  useEffect(() => {
    themeRef.current = theme;
    applyThemeToDocument(theme);
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleStorage = (event: StorageEvent) => {
      if (event.key !== THEME_KEY) return;
      if (event.newValue === 'dark' || event.newValue === 'light') {
        themeRef.current = event.newValue;
        setThemeState(event.newValue);
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  return {
    theme,
    toggleTheme,
    setTheme,
  };
}
