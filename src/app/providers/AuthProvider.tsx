import { authAPI } from "@/modules/auth/api";
import { useAuthStore } from "@/modules/auth/authStore";
import { useEffect, useState, useRef } from "react";

/**
 * AuthProvider - Component bảo vệ ứng dụng, kiểm tra và khôi phục phiên đăng nhập
 * Chạy một lần khi app khởi động để validate session từ localStorage
 */
export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [isChecking, setIsChecking] = useState(true);
  const { isAuthenticated, updateToken, clearAuth, user } = useAuthStore();
  const hasChecked = useRef(false); // Ngăn chặn việc check auth nhiều lần

  useEffect(() => {
    // Tránh duplicate check khi component re-render
    if (hasChecked.current) {
      return;
    }

    /**
     * Kiểm tra và khôi phục phiên đăng nhập
     * - Nếu có user trong localStorage, thử refresh token
     * - Nếu refresh thành công, cập nhật token mới
     * - Nếu thất bại, xóa auth state
     */
    const checkAuth = async () => {
      hasChecked.current = true;

      if (isAuthenticated && user) {
        try {
          const response = await authAPI.refresh();

          if (response.success) {
            updateToken(response.data.accessToken);
          }
        } catch (error) {
          clearAuth();
        }
      }
      setIsChecking(false);
    };

    checkAuth();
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
