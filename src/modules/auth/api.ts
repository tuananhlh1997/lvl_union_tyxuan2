import { axiosInstance } from "@/shared/axios";
import type { ApiResponse, LoginRequest, LoginResponse } from "./auth-type";

/**
 * API endpoints cho xác thực
 */
export const authAPI = {
  /**
   * Đăng nhập với thông tin user
   */
  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    const response = await axiosInstance.post<any>(
      "/auth-server/login",
      credentials
    );
    return response.data;
  },

  /**
   * Đăng xuất và hủy session
   */
  logout: async (): Promise<ApiResponse> => {
    const response = await axiosInstance.post<ApiResponse>(
      "/auth-server/logout"
    );
    return response.data;
  },

  /**
   * Làm mới access token bằng refresh token
   */
  refresh: async (): Promise<LoginResponse> => {
    const response = await axiosInstance.post<LoginResponse>(
      "/auth-server/refresh"
    );
    return response.data;
  },
};