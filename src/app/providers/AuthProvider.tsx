import { authAPI } from "@/modules/auth/api";
import { useAuthStore } from "@/modules/auth/authStore";
import { useEffect, useState, useRef } from "react";
import { TOKEN_CONFIG, debugLog } from "@/config/tokenConfig";

/**
 * AuthProvider - Component bảo vệ ứng dụng, kiểm tra và khôi phục phiên đăng nhập
 * Chạy một lần khi app khởi động để validate session từ localStorage
 */
export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [isChecking, setIsChecking] = useState(true);
  const { isAuthenticated, updateToken, clearAuth, user } = useAuthStore();
  const hasChecked = useRef(false);
  const refreshIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (hasChecked.current) {
      return;
    }

    const checkAuth = async () => {
      hasChecked.current = true;

      if (isAuthenticated && user) {
        try {
          debugLog('Checking initial auth...');
          const response = await authAPI.refresh();

          if (response.success) {
            updateToken(response.data.accessToken);
            debugLog('Initial token refreshed successfully');
          }
        } catch (error) {
          debugLog('Initial auth check failed:', error);
          clearAuth();
        }
      }
      setIsChecking(false);
    };

    checkAuth();
  }, [isAuthenticated, user, updateToken, clearAuth]);

  // Tự động refresh token định kỳ
  useEffect(() => {
    if (!isAuthenticated || !user) {
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
        refreshIntervalRef.current = null;
      }
      return;
    }

    const refreshToken = async () => {
      try {
        debugLog('Auto refreshing token...');
        const response = await authAPI.refresh();
        if (response.success) {
          updateToken(response.data.accessToken);
          debugLog('Token refreshed successfully');
        }
      } catch (error) {
        debugLog('Token refresh failed:', error);
        clearAuth();
        window.location.href = "/login";
      }
    };

    // Refresh theo interval từ config
    refreshIntervalRef.current = setInterval(refreshToken, TOKEN_CONFIG.REFRESH_INTERVAL);
    debugLog(`Token auto-refresh enabled (every ${TOKEN_CONFIG.REFRESH_INTERVAL / 1000}s)`);

    return () => {
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
        debugLog('Token auto-refresh disabled');
      }
    };
  }, [isAuthenticated, user, updateToken, clearAuth]);

  if (isChecking) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
          flexDirection: "column",
          gap: "1rem",
        }}
      >
        <div
          style={{
            border: "4px solid #f3f3f3",
            borderTop: "4px solid #3498db",
            borderRadius: "50%",
            width: "40px",
            height: "40px",
            animation: "spin 1s linear infinite",
          }}
        />
        <p>Đang kiểm tra phiên đăng nhập...</p>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  return <>{children}</>;
};
