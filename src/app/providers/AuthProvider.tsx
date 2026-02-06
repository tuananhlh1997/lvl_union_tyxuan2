import { authAPI } from "@/modules/auth/api";
import { useAuthStore } from "@/modules/auth/authStore";
import { useEffect, useState } from "react";
import { useTokenRefresh } from "@/shared/useTokenRefresh";
import { isTokenExpiringSoon } from "@/shared/utils/jwt";
import { setGlobalRefreshPromise, getGlobalRefreshPromise } from "@/shared/refreshState";

/**
 * AuthProvider - Component bảo vệ ứng dụng, kiểm tra và khôi phục phiên đăng nhập
 * Refresh token TRƯỚC khi render children để tránh 401 trên các API khác
 */
export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [isReady, setIsReady] = useState(false);
  const { isAuthenticated, updateToken, clearAuth, user, accessToken } = useAuthStore();

  // Sử dụng hook tự động refresh token định kỳ, nhưng KHÔNG check ngay khi mount vì AuthProvider đã handle việc này
  useTokenRefresh({ checkOnMount: false });

  useEffect(() => {
    // Nếu không authenticated hoặc không có user, không cần làm gì
    if (!isAuthenticated || !user) {
      setIsReady(true);
      return;
    }

    // Nếu đã có token và token vẫn còn hạn (còn > 5 phút), không cần refresh
    if (accessToken && !isTokenExpiringSoon(accessToken, 5 * 60 * 1000)) {
      setIsReady(true);
      return;
    }

    // Cần refresh token vì: không có token (sau F5) hoặc token sắp hết hạn
    const ensureTokenValid = async () => {
      // If refresh is already in progress, wait for it
      const currentPromise = getGlobalRefreshPromise();
      if (currentPromise) {
        try {
          await currentPromise;
        } catch {
          // Error handled by the original caller
        }
        setIsReady(true);
        return;
      }

      // Start new refresh - store promise for other callers to wait on
      const newPromise = (async () => {
        try {
          const response = await authAPI.refresh();
          if (response.success && response.data?.accessToken) {
            updateToken(response.data.accessToken);
          }
          return true;
        } catch (error) {
          // Get systemType BEFORE clearAuth (which resets it to 'HR')
          const currentSystemType = useAuthStore.getState().systemType;
          clearAuth();
          const loginPath = currentSystemType === 'CD' ? '/CD/login' : '/login';
          window.location.href = loginPath;
          return false;
        }
      })();

      setGlobalRefreshPromise(newPromise);

      try {
        await newPromise;
      } catch {
        // Handled above
      } finally {
        setGlobalRefreshPromise(null);
      }
      setIsReady(true);
    };

    ensureTokenValid();
  }, [isAuthenticated, user, updateToken, clearAuth, accessToken]);

  // Priority Render: Render immediately if we have User Identity (Optimistic UI)
  // This drastically improves LCP. Background refresh will handle the token.
  const shouldRender = isReady || (isAuthenticated && !!user);

  if (!shouldRender) {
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
