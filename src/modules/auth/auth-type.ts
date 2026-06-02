/**
 * Interface cho thông tin người dùng
 */
export interface User {
  userId: string;
  fullName: string;
  isAdmin: boolean;
  startDate: string;
  leaveDate: string;
  loginDate: string;
  isLock: boolean;
  roles: string;
}

/**
 * Response trả về khi đăng nhập thành công
 */
export interface LoginResponse {
  success: boolean;
  message: string;
  messageVi: string;
  data: {
    accessToken: string;
    expiresIn: number;
    user: User;
    ipAddress?: string;
  };
}

/**
 * Request gửi lên khi đăng nhập
 */
export interface LoginRequest {
  userId: string;
  password: string;
}

/**
 * Generic API response format
 */
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  messageVi: string;
  data: T;
}
