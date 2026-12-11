'use client';

import { create } from 'zustand';

export type ThemeMode = 'dark' | 'light';

export const THEME_STORAGE_KEY = 'media_ai_theme';
export const ADVANCED_MODE_STORAGE_KEY = 'media_ai_advanced_mode';

interface UiState {
  theme: ThemeMode;
  isSidebarCollapsed: boolean;
  isMobileNavOpen: boolean;
  advancedMode: boolean;

  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSidebar: () => void;
  setMobileNavOpen: (open: boolean) => void;
  toggleMobileNav: () => void;
  setAdvancedMode: (enabled: boolean) => void;
  toggleAdvancedMode: () => void;
  hydrateAdvancedMode: () => void;
}

export const useUiStore = create<UiState>((set) => ({
  theme: 'light',
  isSidebarCollapsed: false,
  isMobileNavOpen: false,
  advancedMode: false,

  setTheme: (theme) => set({ theme }),
  toggleTheme: () => set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),
  setSidebarCollapsed: (isSidebarCollapsed) => set({ isSidebarCollapsed }),
  toggleSidebar: () => set((state) => ({ isSidebarCollapsed: !state.isSidebarCollapsed })),
  setMobileNavOpen: (isMobileNavOpen) => set({ isMobileNavOpen }),
  toggleMobileNav: () => set((state) => ({ isMobileNavOpen: !state.isMobileNavOpen })),
  setAdvancedMode: (advancedMode) => {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(ADVANCED_MODE_STORAGE_KEY, String(advancedMode));
      } catch {
        // Ignore storage write errors in restricted contexts
      }
    }
    set({ advancedMode });
  },
  toggleAdvancedMode: () =>
    set((state) => {
      const next = !state.advancedMode;
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(ADVANCED_MODE_STORAGE_KEY, String(next));
        } catch {
          // Ignore storage write errors in restricted contexts
        }
      }
      return { advancedMode: next };
    }),
  hydrateAdvancedMode: () => {
    if (typeof window === 'undefined') return;
    try {
      const stored = window.localStorage.getItem(ADVANCED_MODE_STORAGE_KEY);
      if (stored === 'true') {
        set({ advancedMode: true });
      }
    } catch {
      // Ignore storage read errors
    }
  },
}));
