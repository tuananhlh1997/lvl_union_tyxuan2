import { useEffect, useRef } from 'react';
import { useAuthStore } from '@/modules/auth/authStore';
import { authAPI } from '@/modules/auth/api';

/**
 * Hook tự động refresh token định kỳ
 * Sử dụng trong các component cần đảm bảo token luôn hợp lệ
 */
export const useTokenRefresh = (intervalMs: number = 240000) => {
  const { isAuthenticated, user, updateToken, clearAuth } = useAuthStore();
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!isAuthenticated || !user) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    const refreshToken = async () => {
      try {
        const response = await authAPI.refresh();
        if (response.success) {
          updateToken(response.data.accessToken);
          console.log('Token refreshed successfully');
        }
      } catch (error) {
        console.error('Token refresh failed:', error);
        clearAuth();
        window.location.href = '/login';
      }
    };

    // Refresh ngay lập tức khi mount
    refreshToken();

    // Sau đó refresh định kỳ
    intervalRef.current = setInterval(refreshToken, intervalMs);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isAuthenticated, user, updateToken, clearAuth, intervalMs]);
};
