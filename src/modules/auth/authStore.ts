import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { User } from "./auth-type";

interface AuthState {
  // Memory only - không persist
  accessToken: string | null;

  // Persist vào localStorage
  user: User | null;
  isAuthenticated: boolean;
  systemType: 'HR' | 'CD';

  isAutoLogin: boolean;
  ipAddress: string | null;

  // Actions
  setAuth: (token: string, user: User, ipAddress?: string) => void;
  clearAuth: () => void;
  updateToken: (token: string) => void;
  setSystemType: (type: 'HR' | 'CD') => void;
  setIsAutoLogin: (isAuto: boolean) => void;
  setIpAddress: (ip: string) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      user: null,
      isAuthenticated: false,
      systemType: 'HR',
      isAutoLogin: false,
      ipAddress: null,

      setAuth: (token, user, ipAddress) =>
        set({
          accessToken: token,
          user,
          isAuthenticated: true,
          ipAddress, // Only set if provided
        }),

      clearAuth: () =>
        set({
          accessToken: null,
          user: null,
          isAuthenticated: false,
          systemType: 'HR',
          isAutoLogin: false,
          ipAddress: null,
        }),

      updateToken: (token) => set({ accessToken: token }),

      setSystemType: (type) => set({ systemType: type }),

      setIsAutoLogin: (isAuto) => set({ isAutoLogin: isAuto }),
      setIpAddress: (ip) => set({ ipAddress: ip }),
    }),
    {
      name: "auth-storage",
      storage: createJSONStorage(() => localStorage),
      // CHỈ persist user và isAuthenticated, KHÔNG persist accessToken
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        systemType: state.systemType,
        isAutoLogin: state.isAutoLogin,
        ipAddress: state.ipAddress,
      }),
    }
  )
);
