type ThemeListener = () => void

const STORAGE_KEY = 'theme'
const listeners = new Set<ThemeListener>()

const getInitialTheme = () => {
  if (typeof window === 'undefined') return false
  return localStorage.getItem(STORAGE_KEY) === 'dark'
}

let isDarkMode = getInitialTheme()

const notify = () => {
  listeners.forEach((listener) => listener())
}

const applyTheme = (nextValue: boolean) => {
  isDarkMode = nextValue
  if (typeof window !== 'undefined') {
    document.documentElement.classList.toggle('dark', isDarkMode)
    localStorage.setItem(STORAGE_KEY, isDarkMode ? 'dark' : 'light')
  }
  notify()
}

export const themeStore = {
  getSnapshot: () => isDarkMode,
  subscribe: (listener: ThemeListener) => {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
  setDarkMode: (value: boolean) => applyTheme(value),
  toggle: () => applyTheme(!isDarkMode),
  syncWithDom: () => applyTheme(isDarkMode),
}
