import { create } from 'zustand'
import useSettingsStore from './settingsStore'

const useUsageStore = create((set, get) => ({
  todayCount: 0,
  limit: 5,           // default guest limit — overwritten by API/settings on load
  tier: 'guest',      // 'guest' | 'free' | 'pro'
  loaded: false,

  setUsage: ({ used, limit, tier }) => {
    set({ todayCount: used, limit, tier, loaded: true })
  },

  increment: () => {
    set((s) => ({ todayCount: s.todayCount + 1 }))
  },

  // canUse computed inline — call get() in hooks
  canUse: () => {
    const { todayCount, limit, tier } = get()
    if (tier === 'pro') return true
    return todayCount < limit
  },

  reset: () => set({
    todayCount: 0,
    limit: useSettingsStore.getState().guestDailyLimit || 5,
    tier: 'guest',
    loaded: false,
  }),
}))

export default useUsageStore
