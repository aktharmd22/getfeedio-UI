import { useState } from 'react'

export function useLocalStorage(key, defaultValue) {
  const [value, setValue] = useState(() => {
    try {
      const stored = localStorage.getItem(key)
      return stored !== null ? JSON.parse(stored) : defaultValue
    } catch { return defaultValue }
  })

  const set = (newValue) => {
    try {
      const resolved = typeof newValue === 'function' ? newValue(value) : newValue
      setValue(resolved)
      localStorage.setItem(key, JSON.stringify(resolved))
    } catch { setValue(newValue) }
  }

  const clear = () => {
    localStorage.removeItem(key)
    setValue(defaultValue)
  }

  return [value, set, clear]
}
