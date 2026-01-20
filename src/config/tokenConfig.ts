/**
 * Cấu hình Token Refresh
 * Điều chỉnh các giá trị này để phù hợp với backend
 */

export const TOKEN_CONFIG = {
  /**
   * Thời gian refresh token tự động (milliseconds)
   * Mặc định: 4 phút (240000ms)
   * 
   * Khuyến nghị: Nên ngắn hơn token expiry time 1-2 phút
   * Ví dụ: Nếu token hết hạn sau 5 phút, đặt giá trị này là 240000 (4 phút)
   */
  REFRESH_INTERVAL: 240000,

  /**
   * Thời gian hiển thị thông báo lỗi (milliseconds)
   * Mặc định: 3 giây (3000ms)
   */
  ERROR_DISPLAY_DURATION: 3000,

  /**
   * Có bật log debug không
   * Mặc định: false (tắt)
   */
  DEBUG_MODE: false,

  /**
   * Số lần retry tối đa khi refresh token thất bại
   * Mặc định: 1 (không retry)
   */
  MAX_RETRY_ATTEMPTS: 1,
};

/**
 * Helper function để log debug
 */
export const debugLog = (message: string, ...args: any[]) => {
  if (TOKEN_CONFIG.DEBUG_MODE) {
    console.log(`[Token Refresh] ${message}`, ...args);
  }
};
