import { useState, useEffect } from 'react'

/**
 * useAutoSave — works like useState but persists to localStorage automatically.
 * Usage: const [state, setState, clear] = useAutoSave('tool-slug', { key: '' })
 */
export function useAutoSave(toolSlug, initialState) {
  const key = `gf_autosave_${toolSlug}`

  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(key)
      return saved ? { ...initialState, ...JSON.parse(saved) } : initialState
    } catch {
      return initialState
    }
  })

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(key, JSON.stringify(state))
      } catch {}
    }, 500)
    return () => clearTimeout(timer)
  }, [state, key])

  const clear = () => {
    localStorage.removeItem(key)
    setState(initialState)
  }

  return [state, setState, clear]
}
