import { create } from 'zustand'

const useAuthStore = create((set) => ({
  user: null,
  token: localStorage.getItem('gf_token') || null,
  isLoading: true,

  setAuth: (user, token) => {
    localStorage.setItem('gf_token', token)
    set({ user, token, isLoading: false })
  },

  clearAuth: () => {
    localStorage.removeItem('gf_token')
    set({ user: null, token: null, isLoading: false })
  },

  setUser: (user) => set({ user }),
  setLoading: (isLoading) => set({ isLoading }),
}))

export default useAuthStore
