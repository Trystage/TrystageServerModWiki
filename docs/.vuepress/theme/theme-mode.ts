import { readonly, ref } from 'vue'

export type ThemeMode = 'light' | 'dark'

export const THEME_STORAGE_KEY = 'tsw-theme'

const theme = ref<ThemeMode>('light')
let initialized = false

function applyTheme(mode: ThemeMode): void {
  theme.value = mode
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.theme = mode
    document.documentElement.style.colorScheme = mode
  }
}

export function initTheme(): void {
  if (initialized || typeof window === 'undefined') return
  initialized = true

  let stored: string | null = null
  try {
    stored = window.localStorage.getItem(THEME_STORAGE_KEY)
  } catch {
    // Storage can be unavailable in private / embedded contexts.
  }

  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
  applyTheme(stored === 'dark' || stored === 'light' ? stored : prefersDark ? 'dark' : 'light')

  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (event) => {
    let hasStored = false
    try {
      hasStored = window.localStorage.getItem(THEME_STORAGE_KEY) !== null
    } catch {
      // Ignore storage errors; fall back to following the system.
    }
    if (!hasStored) applyTheme(event.matches ? 'dark' : 'light')
  })
}

export function setTheme(mode: ThemeMode): void {
  applyTheme(mode)
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, mode)
  } catch {
    // Ignore storage errors.
  }
}

export function toggleTheme(): void {
  setTheme(theme.value === 'dark' ? 'light' : 'dark')
}

export function useThemeMode() {
  return { theme: readonly(theme), toggleTheme, setTheme }
}
