// Client-side TTL cache for API responses
const store = new Map()

export const apiCache = {
  get(key) {
    const entry = store.get(key)
    if (!entry) return null
    if (Date.now() > entry.expires) { store.delete(key); return null }
    return entry.value
  },
  set(key, value, ttlSeconds) {
    store.set(key, { value, expires: Date.now() + ttlSeconds * 1000 })
  },
  clear() { store.clear() },
}
