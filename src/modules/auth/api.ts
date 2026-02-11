import { axiosInstance } from "@/shared/axios";
import type { ApiResponse, LoginRequest, LoginResponse } from "./auth-type";

export const authAPI = {

  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    const response = await axiosInstance.post<ApiResponse>(
      "/auth-server/loginHttps",
      credentials
    );
    return response.data;
  },

  logout: async (): Promise<ApiResponse> => {
    const response = await axiosInstance.post<ApiResponse>(
      "/auth-server/logout"
    );
    return response.data;
  },

  refresh: async (): Promise<LoginResponse> => {
    const response = await axiosInstance.post<LoginResponse>(
      "/auth-server/refreshHttps"
    );
    return response.data;
  },

  getIpAddress: async (): Promise<ApiResponse<string>> => {
    // Gọi endpoint trên Express server để lấy IP client trực tiếp
    const response = await axiosInstance.get<ApiResponse<string>>('/client-ip');
    return response.data;
  },
};