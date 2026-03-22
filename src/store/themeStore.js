import { create } from 'zustand'

const STORAGE_KEY = 'gf_theme'

// Apply theme to <html> element
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme)
  localStorage.setItem(STORAGE_KEY, theme)
}

// Default = light
const saved = localStorage.getItem(STORAGE_KEY) || 'light'
applyTheme(saved)

const useThemeStore = create((set) => ({
  theme: saved,

  toggle: () => {
    set((s) => {
      const next = s.theme === 'light' ? 'dark' : 'light'
      applyTheme(next)
      return { theme: next }
    })
  },

  setTheme: (theme) => {
    applyTheme(theme)
    set({ theme })
  },
}))

export default useThemeStore
