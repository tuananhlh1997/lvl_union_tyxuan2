import { useAuthStore } from "@/modules/auth/authStore";
import { Navigate, useLocation } from "react-router-dom";
import { useEffect, useState, useRef } from "react";
import { useSplitPanelStore } from "@/modules/home/split-panel-store";
import { clearAllPageSessionStorage } from "@/modules/home/clearSessionStorage";

const SESSION_MARKER_KEY = 'hr_session_active';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

/**
 * ProtectedRoute - Component bảo vệ các route cần xác thực
 * Kiểm tra trạng thái đăng nhập và chuyển hướng đến login nếu chưa auth
 * Also validates that auth state is consistent (has token or can refresh)
 * 
 * Session Logic:
 * - Uses sessionStorage marker 'hr_session_active' to detect session continuity.
 * - If marker exists: Keep state. If on Home but have active tabs -> Resume active tab.
 * - If marker missing: Reset state (New Tab, Browser Restart).
 */
export const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const { isAuthenticated, accessToken, user, clearAuth } = useAuthStore();
  const location = useLocation();
  const [shouldRedirectToHome, setShouldRedirectToHome] = useState(false);
  const [resumePath, setResumePath] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    // If isAuthenticated is true but we have no token and no user
    // This means localStorage has stale data - clear it
    if (isAuthenticated && !accessToken && !user) {
      clearAuth();
    }
  }, [isAuthenticated, accessToken, user, clearAuth]);

  useEffect(() => {
    // Check marker logic
    if (isAuthenticated) {
      const sessionMarker = sessionStorage.getItem(SESSION_MARKER_KEY);
      const isHomePath = location.pathname === '/home' || location.pathname === '/CD';
      const isLoadingPath = location.pathname.includes('/loading');

      if (!sessionMarker) {
        // Case: New Session (Browser Restart / New Tab)
        // Action: Clean slate

        // 1. Clear persistent tabs
        useSplitPanelStore.getState().clearAll();

        // 2. Clear page filters
        clearAllPageSessionStorage();

        // 3. Set marker for this new session
        sessionStorage.setItem(SESSION_MARKER_KEY, 'true');

        // 4. Force redirect to Home if deep linked
        if (!isHomePath && !isLoadingPath) {
          setShouldRedirectToHome(true);
        }
      } else {
        // Case: Refresh (F5) OR Manual Navigation in same tab
        // If user navigates to Home (e.g. types '/') but has Open Tabs -> Redirect back to active tab
        // ensuring "Job Resume" experience.
        if (isHomePath) {
          const panels = useSplitPanelStore.getState().panels;
          if (panels && panels.length > 0) {
            const firstPanel = panels[0];
            // Find active item or fallback to last item
            const activeItem = firstPanel.items.find(i => i.id === firstPanel.activeItemId) ||
              (firstPanel.items.length > 0 ? firstPanel.items[firstPanel.items.length - 1] : null);

            if (activeItem && activeItem.path) {
              // Resume to active task
              setResumePath(activeItem.path);
            }
          }
        }
      }
    }

    setIsChecking(false);
  }, []); // Run once on mount

  // Wait for session check to complete
  if (isChecking) {
    return null;
  }

  // Check both isAuthenticated flag AND either has token or user data
  const isValidAuth = isAuthenticated && (!!accessToken || !!user);

  // Nếu chưa đăng nhập, chuyển hướng về trang login
  if (!isValidAuth) {
    // Determine login path based on current path
    const loginPath = location.pathname.startsWith('/CD') ? '/CD/login' : '/login';
    return <Navigate to={loginPath} replace />;
  }

  // Redirect logic
  if (shouldRedirectToHome) {
    const homePath = location.pathname.startsWith('/CD') ? '/CD' : '/home';
    return <Navigate to={homePath} replace />;
  }

  if (resumePath && location.pathname !== resumePath) {
    return <Navigate to={resumePath} replace />;
  }

  return <>{children}</>;
};
