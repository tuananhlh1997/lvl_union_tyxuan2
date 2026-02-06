import { useEffect, useRef, useCallback } from 'react';
import { useAuthStore } from '@/modules/auth/authStore';
import { authAPI } from '@/modules/auth/api';

/**
 * Hook tự động refresh token thông minh
 * - Chỉ refresh khi token sắp hết hạn
 * - Tránh gọi API không cần thiết
 * - Xử lý cleanup đúng cách
 */
export const useTokenRefresh = (options?: {
  /** Thời gian refresh trước khi token hết hạn (ms). Default: 60000 (1 phút) */
  refreshBeforeExpiry?: number;
  /** Interval kiểm tra token (ms). Default: 30000 (30 giây) */
  checkInterval?: number;
  /** Có kiểm tra ngay lập tức khi mount không. Default: true */
  checkOnMount?: boolean;
}) => {
  const { refreshBeforeExpiry = 60000, checkInterval = 30000, checkOnMount = true } = options || {};

  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const accessToken = useAuthStore((state) => state.accessToken);
  const updateToken = useAuthStore((state) => state.updateToken);
  const clearAuth = useAuthStore((state) => state.clearAuth);

  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const isRefreshingRef = useRef(false);

  // Parse JWT để lấy expiry time
  const getTokenExpiry = useCallback((token: string): number | null => {
    try {
      const payload = token.split('.')[1];
      const decoded = JSON.parse(atob(payload));
      return decoded.exp ? decoded.exp * 1000 : null; // Convert to milliseconds
    } catch {
      return null;
    }
  }, []);

  // Kiểm tra xem token có sắp hết hạn không
  const isTokenExpiringSoon = useCallback((token: string): boolean => {
    const expiry = getTokenExpiry(token);
    if (!expiry) return true; // Không có expiry -> cần refresh

    const now = Date.now();
    const timeUntilExpiry = expiry - now;

    return timeUntilExpiry <= refreshBeforeExpiry;
  }, [getTokenExpiry, refreshBeforeExpiry]);

  // Hàm refresh token
  const refreshToken = useCallback(async () => {
    // Tránh refresh nhiều lần cùng lúc
    if (isRefreshingRef.current) return;

    // Không refresh nếu chưa đăng nhập
    if (!isAuthenticated || !accessToken) return;

    // Chỉ refresh nếu token sắp hết hạn
    if (!isTokenExpiringSoon(accessToken)) return;

    isRefreshingRef.current = true;

    try {
      const response = await authAPI.refresh();
      if (response.success && response.data?.accessToken) {
        updateToken(response.data.accessToken);
      }
    } catch (error) {
      // Token refresh thất bại -> logout
      clearAuth();
      window.location.href = '/login';
    } finally {
      isRefreshingRef.current = false;
    }
  }, [isAuthenticated, accessToken, isTokenExpiringSoon, updateToken, clearAuth]);

  useEffect(() => {
    // Không làm gì nếu chưa đăng nhập
    if (!isAuthenticated || !accessToken) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    // Kiểm tra token ngay lập tức nếu được enable
    if (checkOnMount) {
      refreshToken();
    }

    // Kiểm tra định kỳ
    intervalRef.current = setInterval(refreshToken, checkInterval);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isAuthenticated, accessToken, refreshToken, checkInterval, checkOnMount]);
};
