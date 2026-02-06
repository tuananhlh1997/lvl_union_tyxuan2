import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "./authStore";
import type { LoginRequest } from "./auth-type";
import { authAPI } from "./api";

export const useAuth = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { setAuth, clearAuth, setIpAddress } = useAuthStore();

  const loginMutation = useMutation({
    mutationFn: (credentials: LoginRequest) => {
      return authAPI.login(credentials)
    },
    onSuccess: (data) => {
      if (data.success) {
        const { accessToken, user, ipAddress } = data.data;
        setAuth(accessToken, user, ipAddress);
        if (ipAddress) {
          useAuthStore.getState().setIpAddress(ipAddress);
        }
      }
    },
    onError: (error: any) => {
      if (!error.response) {
        // Network error
      } else {
        console.error("Login API failed:", error);
      }
    },
  });

  const logoutMutation = useMutation({
    mutationFn: () => authAPI.logout(),
    onSuccess: () => {
      clearAuth();
      queryClient.clear();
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
