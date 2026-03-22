import { describe, it, expect, beforeEach, vi } from 'vitest'

// Mock localStorage before importing the store
const localStorageMock = (() => {
  let store = {}
  return {
    getItem: (key) => store[key] ?? null,
    setItem: (key, val) => { store[key] = val },
    removeItem: (key) => { delete store[key] },
    clear: () => { store = {} },
  }
})()
Object.defineProperty(window, 'localStorage', { value: localStorageMock })

// Mock document.documentElement
const htmlEl = document.documentElement
const setAttribute = vi.spyOn(htmlEl, 'setAttribute')

describe('themeStore', () => {
  beforeEach(async () => {
    localStorageMock.clear()
    setAttribute.mockClear()
    // Re-import fresh each time
    vi.resetModules()
  })

  it('defaults to light theme', async () => {
    const { default: useThemeStore } = await import('@/store/themeStore')
    expect(useThemeStore.getState().theme).toBe('light')
  })

  it('toggle switches light to dark', async () => {
    const { default: useThemeStore } = await import('@/store/themeStore')
    useThemeStore.getState().toggle()
    expect(useThemeStore.getState().theme).toBe('dark')
  })

  it('toggle switches dark to light', async () => {
    localStorageMock.setItem('gf_theme', 'dark')
    const { default: useThemeStore } = await import('@/store/themeStore')
    useThemeStore.getState().toggle()
    expect(useThemeStore.getState().theme).toBe('light')
  })

  it('setTheme sets the theme directly', async () => {
    const { default: useThemeStore } = await import('@/store/themeStore')
    useThemeStore.getState().setTheme('dark')
    expect(useThemeStore.getState().theme).toBe('dark')
  })
})
