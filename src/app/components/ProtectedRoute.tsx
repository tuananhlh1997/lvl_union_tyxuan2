import { useAuthStore } from "@/modules/auth/authStore";
import { Navigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";

const SESSION_MARKER_KEY = 'hr_session_active';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

/**
 * ProtectedRoute - Component bảo vệ các route cần xác thực
 * Kiểm tra trạng thái đăng nhập và chuyển hướng đến login nếu chưa auth
 */
export const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const { isAuthenticated, accessToken, user, clearAuth } = useAuthStore();
  const location = useLocation();
  const [shouldRedirectToHome, setShouldRedirectToHome] = useState(false);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    if (isAuthenticated && !accessToken && !user) {
      clearAuth();
    }
  }, [isAuthenticated, accessToken, user, clearAuth]);

  useEffect(() => {
    if (isAuthenticated) {
      const sessionMarker = sessionStorage.getItem(SESSION_MARKER_KEY);
      const isHomePath = location.pathname === '/home' || location.pathname === '/CD';
      const isLoadingPath = location.pathname.includes('/loading');

      if (!sessionMarker) {
        sessionStorage.setItem(SESSION_MARKER_KEY, 'true');
        if (!isHomePath && !isLoadingPath) {
          setShouldRedirectToHome(true);
        }
      }
    }
    setIsChecking(false);
  }, []);

  if (isChecking) {
    return null;
  }

  const isValidAuth = isAuthenticated && (!!accessToken || !!user);

  if (!isValidAuth) {
    return <Navigate to="/login" replace />;
  }

  if (shouldRedirectToHome) {
    const homePath = location.pathname.startsWith('/CD') ? '/CD' : '/home';
    return <Navigate to={homePath} replace />;
  }

  return <>{children}</>;
};
