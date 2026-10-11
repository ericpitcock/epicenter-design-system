import { customRef, type Ref } from 'vue'

import type { Theme } from '../types'

const STORAGE_KEY = 'theme-preference'

const isBrowser = typeof window !== 'undefined'

/** Get initial theme based on priority: localStorage > OS preference > default (dark) */
const getInitialTheme = (): Theme => {
  if (!isBrowser) return 'dark'

  const stored = localStorage.getItem(STORAGE_KEY)
  if (stored === 'light' || stored === 'dark') {
    return stored
  }

  if (window.matchMedia?.('(prefers-color-scheme: light)').matches) {
    return 'light'
  }

  return 'dark'
}

// Shared theme state (lazy initialization)
let theme: Ref<Theme> | null = null
let isInitialized = false

/**
 * Changes the theme without recording it as the user's choice. Writing
 * `theme.value` persists — that is a choice — so following the OS and
 * clearing the preference go through this instead. Both used to go through
 * the setter, which saved the value: the first OS change ended OS-following
 * for good, and clearThemePreference saved the theme it had just cleared.
 */
let applyUnpersisted: ((value: Theme) => void) | null = null

/** Apply theme to DOM */
const applyTheme = (value: Theme): void => {
  if (typeof document !== 'undefined') {
    document.documentElement.classList.remove('light-theme', 'dark-theme')
    document.documentElement.classList.add(`${value}-theme`)
  }
}

/**
 * Initialize the theme system. Called by the theme plugin or manually.
 * Safe to call multiple times — subsequent calls return the existing ref.
 */
export const initializeTheme = (): Ref<Theme> => {
  if (isInitialized && theme) return theme

  let themeValue = getInitialTheme()

  theme = customRef<Theme>((track, trigger) => {
    const update = (value: Theme): void => {
      themeValue = value
      applyTheme(value)
      trigger()
    }

    applyUnpersisted = update

    return {
      get() {
        track()
        return themeValue
      },
      set(value) {
        update(value)
        if (isBrowser) localStorage.setItem(STORAGE_KEY, value)
      }
    }
  })

  isInitialized = true

  if (typeof document !== 'undefined') {
    applyTheme(theme.value)
  }

  if (isBrowser && window.matchMedia) {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: light)')
    mediaQuery.addEventListener('change', (e: MediaQueryListEvent) => {
      if (!localStorage.getItem(STORAGE_KEY)) {
        applyUnpersisted?.(e.matches ? 'light' : 'dark')
      }
    })
  }

  return theme
}

/** Return type of the useTheme composable */
export interface UseThemeReturn {
  /** Remove persisted theme preference and revert to OS/default */
  clearThemePreference: () => void
  /** Resolve the initial theme (localStorage > OS > dark) */
  getInitialTheme: () => Theme
  /** Explicitly set the theme */
  setTheme: (newTheme: Theme) => void
  /** Reactive theme ref */
  theme: Ref<Theme>
  /** Toggle between light and dark */
  toggleTheme: () => void
}

const toggleTheme = (): void => {
  if (!theme) {
    console.warn('Theme system not initialized. Call initializeTheme() or use the theme plugin.')
    return
  }
  theme.value = theme.value === 'light' ? 'dark' : 'light'
}

const setTheme = (newTheme: Theme): void => {
  if (!theme) {
    console.warn('Theme system not initialized. Call initializeTheme() or use the theme plugin.')
    return
  }
  if (newTheme === 'light' || newTheme === 'dark') {
    theme.value = newTheme
  }
}

const clearThemePreference = (): void => {
  if (!theme) {
    console.warn('Theme system not initialized. Call initializeTheme() or use the theme plugin.')
    return
  }
  if (isBrowser) localStorage.removeItem(STORAGE_KEY)
  applyUnpersisted?.(getInitialTheme())
}

/**
 * Composable for reading and controlling the application theme.
 *
 * @example
 * ```ts
 * const { theme, toggleTheme } = useTheme()
 * ```
 */
export const useTheme = (): UseThemeReturn => {
  if (!isInitialized) {
    initializeTheme()
  }

  return {
    clearThemePreference,
    getInitialTheme,
    setTheme,
    theme: theme as Ref<Theme>,
    toggleTheme,
  }
}