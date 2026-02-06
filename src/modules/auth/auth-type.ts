/**
 * Interface cho thông tin người dùng
 */
export interface User {
  user_ID: string;
  fullName: string;
  is_Admin: boolean;
  start_Date: string;
  leave_Date: string;
  login_Date: string;
  is_Lock: boolean;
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
  user_ID: string;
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
