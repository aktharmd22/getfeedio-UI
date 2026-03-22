import { create } from 'zustand'

const useSettingsStore = create((set) => ({
  siteName: 'GetFeedio Tools',
  siteTagline: 'Free online tools for everyone.',
  logoUrl: '',
  faviconUrl: '',
  guestDailyLimit: 3,
  freeDailyLimit: 20,
  proDailyLimit: 9999,
  maintenanceMode: false,
  loaded: false,

  setSettings: (data) => set((prev) => {
    const patch = { loaded: true }
    Object.entries(data).forEach(([k, v]) => { if (v !== undefined) patch[k] = v })
    return { ...prev, ...patch }
  }),
}))

export default useSettingsStore
