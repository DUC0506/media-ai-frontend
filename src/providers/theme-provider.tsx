'use client';

import { useEffect, type ReactNode } from 'react';
import { THEME_STORAGE_KEY, useUiStore, type ThemeMode } from '@/stores/ui.store';

function applyThemeClass(theme: ThemeMode): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
  root.style.colorScheme = theme;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const theme = useUiStore((state) => state.theme);
  const setTheme = useUiStore((state) => state.setTheme);

  // Hydrate user's stored theme preference after mount to avoid SSR/CSR mismatches
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') {
        setTheme(saved);
        applyThemeClass(saved);
        return;
      }
    } catch {
      // Ignore storage access errors
    }
    applyThemeClass(useUiStore.getState().theme);
  }, [setTheme]);

  useEffect(() => {
    applyThemeClass(theme);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage write errors
    }
  }, [theme]);

  return <>{children}</>;
}
