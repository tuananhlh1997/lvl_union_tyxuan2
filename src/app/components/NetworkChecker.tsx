import { useEffect, useRef, useCallback } from 'react';
import { useAuthStore } from '@/modules/auth/authStore';
import { toast } from '@/components/ui/use-toast';
import { axiosInstance } from '@/shared/axios';
import { router } from '../router';

const PING_INTERVAL = 30000; // 30 giây - tăng từ 10s để giảm tải
const PING_TIMEOUT = 5000;

export function NetworkChecker() {
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const isActiveRef = useRef(true); // Track if tab is active

    // Ping function
    const pingServer = useCallback(async () => {
        // Chỉ ping khi: online + tab đang active
        if (!navigator.onLine || !isActiveRef.current) return;

        try {
            await axiosInstance.get('/WebMenu', {
                params: { ping: true },
                timeout: PING_TIMEOUT
            });
        } catch {
            // Axios interceptor sẽ xử lý redirect nếu lỗi mạng
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
        }
    }, []);

    // Start/Stop polling
    const startPolling = useCallback(() => {
        if (intervalRef.current) return; // Already polling
        intervalRef.current = setInterval(pingServer, PING_INTERVAL);
    }, [pingServer]);

    const stopPolling = useCallback(() => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
    }, []);

    useEffect(() => {
        // 1. Handle browser offline event
        const handleOffline = () => {
            toast({
                title: "Mất kết nối mạng",
                description: "Đường truyền internet bị ngắt. Vui lòng trở lại trang đăng nhập.",
                variant: "destructive",
            });
            useAuthStore.getState().clearAuth();
            router.navigate('/login');
        };

        // 2. Handle tab visibility change - chỉ ping khi tab active
        const handleVisibilityChange = () => {
            if (document.hidden) {
                isActiveRef.current = false;
                stopPolling(); // Dừng polling khi tab bị ẩn
            } else {
                isActiveRef.current = true;
                startPolling(); // Tiếp tục polling khi tab active
            }
        };

        // 3. Handle window focus/blur - tối ưu thêm khi user focus ra app khác
        const handleFocus = () => {
            isActiveRef.current = true;
            startPolling();
        };

        const handleBlur = () => {
            isActiveRef.current = false;
            stopPolling();
        };

        // Register event listeners
        window.addEventListener('offline', handleOffline);
        document.addEventListener('visibilitychange', handleVisibilityChange);
        window.addEventListener('focus', handleFocus);
        window.addEventListener('blur', handleBlur);

        // Start polling initially (only if tab is visible)
        if (!document.hidden) {
            startPolling();
        }

        // Cleanup
        return () => {
            window.removeEventListener('offline', handleOffline);
            document.removeEventListener('visibilitychange', handleVisibilityChange);
            window.removeEventListener('focus', handleFocus);
            window.removeEventListener('blur', handleBlur);
            stopPolling();
        };
    }, [startPolling, stopPolling]);

    return null; // Component này không render UI gì cả
}
