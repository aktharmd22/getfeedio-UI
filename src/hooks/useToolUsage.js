import { useState, useCallback } from 'react'
import api from '@/lib/axios'
import useUsageStore from '@/store/usageStore'
import useAuthStore from '@/store/authStore'
import { trackToolUse, trackLimitHit } from '@/lib/analytics'
import { TOOLS } from '@/lib/constants'

export function useToolUsage(slug) {
  const { todayCount, limit, tier, increment, canUse } = useUsageStore()
  const { user } = useAuthStore()
  const [showUpgrade, setShowUpgrade] = useState(false)
  const [isRecording, setIsRecording] = useState(false)

  const recordUsage = useCallback(async () => {
    if (!canUse()) {
      setShowUpgrade(true)
      trackLimitHit(tier, slug)
      return false
    }

    setIsRecording(true)
    try {
      await api.post(`/api/tools/${slug}`, { input: '__logged__' })
      increment()
      const category = TOOLS.find(t => t.slug === slug)?.category
      trackToolUse(slug, category)
      return true
    } catch (err) {
      if (err.response?.status === 429) {
        setShowUpgrade(true)
        trackLimitHit(tier, slug)
        const data = err.response.data
        if (data?.used !== undefined) {
          useUsageStore.getState().setUsage({
            used: data.used,
            limit: data.limit,
            tier: data.tier || tier,
          })
        }
        return false
      }
      return true
    } finally {
      setIsRecording(false)
    }
  }, [slug, canUse, increment, tier])

  const usageDisplay = tier === 'pro' ? 'Unlimited' : `${todayCount} / ${limit} today`

  return {
    canUse: canUse(),
    recordUsage,
    usageDisplay,
    showUpgrade,
    closeUpgrade: () => setShowUpgrade(false),
    isRecording,
    todayCount,
    limit,
    tier,
  }
}
