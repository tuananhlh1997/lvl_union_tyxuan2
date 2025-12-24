import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { User } from "./auth-type";

interface AuthState {
  // Memory only - không persist
  accessToken: string | null;

  // Persist vào localStorage
  user: User | null;
  isAuthenticated: boolean;

  // Actions
  setAuth: (token: string, user: User) => void;
  clearAuth: () => void;
  updateToken: (token: string) => void;
}

/**
 * useAuthStore - Zustand store quản lý trạng thái xác thực
 * - Lưu user và isAuthenticated vào localStorage
 * - accessToken chỉ lưu trong memory để bảo mật
 * - Tự động khôi phục state khi reload trang
 */
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      user: null,
      isAuthenticated: false,

      /**
       * Đặt thông tin xác thực sau khi đăng nhập thành công
       */
      setAuth: (token, user) =>
        set({
          accessToken: token,
          user,
          isAuthenticated: true,
        }),

      /**
       * Xóa toàn bộ thông tin xác thực khi đăng xuất
       */
      clearAuth: () =>
        set({
          accessToken: null,
          user: null,
          isAuthenticated: false,
        }),

      /**
       * Cập nhật token mới (dùng cho refresh token)
       */
      updateToken: (token) => set({ accessToken: token }),
    }),
    {
      name: "auth-storage",
      storage: createJSONStorage(() => localStorage),
      // CHỈ persist user và isAuthenticated, KHÔNG persist accessToken
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
