import { describe, it, expect, beforeEach } from 'vitest'
import useUsageStore from '@/store/usageStore'

beforeEach(() => {
  useUsageStore.setState({ todayCount: 0, limit: 3, tier: 'guest' })
})

describe('usageStore', () => {
  it('has correct initial state', () => {
    const s = useUsageStore.getState()
    expect(s.todayCount).toBe(0)
    expect(s.tier).toBe('guest')
  })

  it('setUsage updates all fields', () => {
    useUsageStore.getState().setUsage({ used: 2, limit: 10, tier: 'free' })
    const s = useUsageStore.getState()
    expect(s.todayCount).toBe(2)
    expect(s.limit).toBe(10)
    expect(s.tier).toBe('free')
  })

  it('canUse returns true when under limit', () => {
    useUsageStore.setState({ todayCount: 2, limit: 3, tier: 'guest' })
    expect(useUsageStore.getState().canUse()).toBe(true)
  })

  it('canUse returns false when at limit', () => {
    useUsageStore.setState({ todayCount: 3, limit: 3, tier: 'guest' })
    expect(useUsageStore.getState().canUse()).toBe(false)
  })

  it('canUse returns true for pro regardless of count', () => {
    useUsageStore.setState({ todayCount: 9999, limit: 9999, tier: 'pro' })
    expect(useUsageStore.getState().canUse()).toBe(true)
  })

  it('increment increases todayCount by 1', () => {
    useUsageStore.setState({ todayCount: 1, limit: 5, tier: 'free' })
    useUsageStore.getState().increment()
    expect(useUsageStore.getState().todayCount).toBe(2)
  })
})
