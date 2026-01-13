import { axiosInstance } from "@/shared/axios";
import type { ApiResponse, LoginRequest, LoginResponse } from "./auth-type";

export const authAPI = {

  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    const response = await axiosInstance.post<ApiResponse>(
      "/auth-server/login",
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
      "/auth-server/refresh"
    );
    return response.data;
  },
};