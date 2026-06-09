import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useAuthStore = create(
  persist(
    (set) => ({
      token: null,
      user:  null,

      setAuth: (token, user) => set({ token, user }),

      logout: () => set({ token: null, user: null }),

      // Cập nhật thông tin user sau khi verify SĐT / update profile
      updateUser: (partial) =>
        set((s) => ({ user: s.user ? { ...s.user, ...partial } : null })),
    }),
    {
      name: 'containerops-auth',
      // Chỉ persist token + user (không persist hàm)
      partialize: (s) => ({ token: s.token, user: s.user }),
    }
  )
)
