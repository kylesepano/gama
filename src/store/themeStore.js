import { create } from 'zustand';

const THEME_KEY = 'taskflow-theme';

export const useThemeStore = create((set, get) => ({
  theme: 'system',
  hydrateTheme: () => {
    const theme = localStorage.getItem(THEME_KEY) || 'system';
    set({ theme });
    get().applyTheme(theme);
  },
  setTheme: (theme) => {
    localStorage.setItem(THEME_KEY, theme);
    set({ theme });
    get().applyTheme(theme);
  },
  applyTheme: (theme) => {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.classList.toggle('dark', theme === 'dark' || (theme === 'system' && prefersDark));
  },
}));
