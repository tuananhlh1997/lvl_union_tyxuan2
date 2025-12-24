import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "./authStore";
import type { LoginRequest } from "./auth-type";
import { authAPI } from "./api";

/**
 * useAuth - Custom hook quản lý các thao tác xác thực
 * Cung cấp các hàm login, logout và trạng thái loading
 */
export const useAuth = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { setAuth, clearAuth } = useAuthStore();

  // Mutation cho việc đăng nhập
  const loginMutation = useMutation({
    mutationFn: (credentials: LoginRequest) => {
      console.log('Making API call to:', credentials)
      return authAPI.login(credentials)
    },
    onSuccess: (data) => {
      console.log('API response:', data)
      if (data.success) {
        setAuth(data.data.accessToken, data.data.user);
      }
    },
    onError: (error: any) => {
      console.error("Login API failed:", error);
    },
  });

  // Mutation cho việc đăng xuất
  const logoutMutation = useMutation({
    mutationFn: () => authAPI.logout(),
    onSuccess: () => {
      clearAuth();
      queryClient.clear(); // Xóa tất cả cache
      navigate("/login");
    },
  });

  return {
    login: loginMutation.mutateAsync,
    logout: logoutMutation.mutate,
    isLoggingIn: loginMutation.isPending,
    isLoggingOut: logoutMutation.isPending,
    loginError: loginMutation.error,
  };
};
