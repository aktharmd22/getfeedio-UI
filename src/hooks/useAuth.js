import { useEffect } from 'react'
import api from '@/lib/axios'
import useAuthStore from '@/store/authStore'
import useUsageStore from '@/store/usageStore'
import useSettingsStore from '@/store/settingsStore'

export function useAuth() {
  const { user, token, setAuth, clearAuth, setLoading } = useAuthStore()
  const { setUsage } = useUsageStore()

  useEffect(() => {
    fetchPublicSettings()
    if (!token) {
      setLoading(false)
      fetchUsage()
      return
    }
    fetchMe()
  }, [])

  const fetchPublicSettings = async () => {
    try {
      const res = await api.get('/api/settings/public')
      const d = res.data
      const guestLimit = d.guest_daily_limit ? parseInt(d.guest_daily_limit) : undefined
      useSettingsStore.getState().setSettings({
        siteName:       d.site_name       ?? undefined,
        siteTagline:    d.site_tagline    ?? undefined,
        logoUrl:        d.logo_url        ?? undefined,
        faviconUrl:     d.favicon_url     ?? undefined,
        guestDailyLimit: guestLimit,
        freeDailyLimit:  d.free_user_daily_limit ? parseInt(d.free_user_daily_limit) : undefined,
        proDailyLimit:   d.pro_user_daily_limit  ? parseInt(d.pro_user_daily_limit) : undefined,
        maintenanceMode: d.maintenance_mode === 'true' || d.maintenance_mode === true,
      })
      // Push guest limit into usageStore immediately (before /api/me/usage returns)
      if (!token && guestLimit) {
        const current = useUsageStore.getState()
        if (current.tier === 'guest') {
          useUsageStore.getState().setUsage({
            used: current.todayCount,
            limit: guestLimit,
            tier: 'guest',
          })
        }
      }
    } catch {
      // Keep store defaults
    }
  }

  const fetchMe = async () => {
    try {
      const res = await api.get('/api/me')
      useAuthStore.getState().setUser(res.data.user)
      useAuthStore.getState().setLoading(false)
      fetchUsage()
    } catch {
      clearAuth()
      fetchUsage()
    }
  }

  const fetchUsage = async () => {
    try {
      const res = await api.get('/api/me/usage')
      setUsage(res.data)
    } catch {
      // Default guest values already in store
    }
  }

  const logout = async () => {
    try { await api.post('/api/logout') } catch { /* ignore */ }
    clearAuth()
    useUsageStore.getState().reset()
  }

  return { user, token, logout }
}
