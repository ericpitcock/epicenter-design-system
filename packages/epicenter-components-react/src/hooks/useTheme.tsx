import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useState, ReactNode } from 'react';

type Theme = 'light' | 'dark';

const STORAGE_KEY = 'theme-preference';

interface ThemeContextValue {
  clearThemePreference: () => void;
  setTheme: (newTheme: Theme) => void;
  theme: Theme;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

// Storage can be missing (server render) or throw (blocked cookies, some
// private modes). A theme preference is a nicety: failing to read or save one
// must not take down the provider, and with it the app.
const storage = {
  get(): string | null {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch {
      return null;
    }
  },
  set(value: Theme) {
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch {
      // Not persisted; the theme still applies for this session
    }
  },
  remove() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Nothing stored to remove
    }
  },
};

// The class has to be on <html> before first paint, or a light-theme visitor
// sees one dark frame. useLayoutEffect warns during React 18 server renders.
const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

// Get initial theme based on priority: localStorage > OS preference > default (dark)
function getInitialTheme(): Theme {
  // Check localStorage first
  const stored = storage.get();
  if (stored === 'light' || stored === 'dark') {
    return stored;
  }

  // Check OS preference
  if (typeof window !== 'undefined' && window.matchMedia) {
    const lightQuery = window.matchMedia('(prefers-color-scheme: light)');
    const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

    if (lightQuery.matches) {
      return 'light';
    }
    if (darkQuery.matches) {
      return 'dark';
    }
  }

  // Default to dark
  return 'dark';
}

// Apply theme to DOM
function applyTheme(value: Theme) {
  if (typeof document !== 'undefined') {
    document.documentElement.classList.remove('light-theme', 'dark-theme');
    document.documentElement.classList.add(`${value}-theme`);
  }
}

interface ThemeProviderProps {
  children: ReactNode;
}

/**
 * ThemeProvider - Provides theme context to the application
 */
export function ThemeProvider({ children }: ThemeProviderProps) {
  const [theme, setThemeState] = useState<Theme>(getInitialTheme);

  // Apply theme on mount and when it changes. Persisting is not done here:
  // that saved every visitor's OS theme on first load, so the app never
  // followed the OS again. Only an explicit toggle or set is a choice.
  useIsomorphicLayoutEffect(() => {
    applyTheme(theme);
  }, [theme]);

  // Listen for OS preference changes
  useEffect(() => {
    if (!window.matchMedia) return;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: light)');
    const handleChange = (e: MediaQueryListEvent) => {
      // Only update if user hasn't set a preference
      if (!storage.get()) {
        setThemeState(e.matches ? 'light' : 'dark');
      }
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  // Persisting happens outside the state updater, which must stay pure:
  // StrictMode calls updaters twice.
  const toggleTheme = useCallback(() => {
    const next = theme === 'light' ? 'dark' : 'light';
    storage.set(next);
    setThemeState(next);
  }, [theme]);

  const setTheme = useCallback((newTheme: Theme) => {
    storage.set(newTheme);
    setThemeState(newTheme);
  }, []);

  const clearThemePreference = useCallback(() => {
    storage.remove();
    setThemeState(getInitialTheme());
  }, []);

  // Every useTheme consumer re-renders when this value changes identity, so
  // it only does when the theme does.
  const value = useMemo<ThemeContextValue>(() => ({
    theme,
    toggleTheme,
    setTheme,
    clearThemePreference,
  }), [theme, toggleTheme, setTheme, clearThemePreference]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/**
 * useTheme - Hook to access theme context
 */
export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

export { getInitialTheme };
