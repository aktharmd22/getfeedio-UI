import { describe, it, expect, beforeEach } from 'vitest'
import useSettingsStore from '@/store/settingsStore'

beforeEach(() => {
  useSettingsStore.setState({
    siteName: 'GetFeedio Tools',
    siteTagline: 'Free online tools for everyone.',
    logoUrl: '',
    faviconUrl: '',
    guestDailyLimit: 3,
    freeDailyLimit: 20,
    proDailyLimit: 9999,
    maintenanceMode: false,
    loaded: false,
  })
})

describe('settingsStore', () => {
  it('has correct initial defaults', () => {
    const s = useSettingsStore.getState()
    expect(s.siteName).toBe('GetFeedio Tools')
    expect(s.guestDailyLimit).toBe(3)
    expect(s.loaded).toBe(false)
  })

  it('setSettings updates only defined keys', () => {
    useSettingsStore.getState().setSettings({ siteName: 'NewName' })
    const s = useSettingsStore.getState()
    expect(s.siteName).toBe('NewName')
    expect(s.siteTagline).toBe('Free online tools for everyone.')
  })

  it('setSettings ignores undefined values', () => {
    useSettingsStore.getState().setSettings({ siteName: undefined, guestDailyLimit: 5 })
    const s = useSettingsStore.getState()
    expect(s.siteName).toBe('GetFeedio Tools')
    expect(s.guestDailyLimit).toBe(5)
  })

  it('setSettings marks loaded as true', () => {
    useSettingsStore.getState().setSettings({ siteName: 'X' })
    expect(useSettingsStore.getState().loaded).toBe(true)
  })

  it('setSettings updates logoUrl', () => {
    useSettingsStore.getState().setSettings({ logoUrl: 'http://localhost:8001/storage/logo.png' })
    expect(useSettingsStore.getState().logoUrl).toBe('http://localhost:8001/storage/logo.png')
  })
})
