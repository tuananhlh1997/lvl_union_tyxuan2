import { useEffect, useState } from 'react';
import { useAuthStore } from '@/modules/auth/authStore';
import { axiosInstance } from '@/shared/axios';
import { AxiosError } from 'axios';
import { TOKEN_CONFIG } from '@/config/tokenConfig';

export const ConnectionMonitor = () => {
  const [error, setError] = useState<string | null>(null);
  const [showError, setShowError] = useState(false);
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated) return;

    const interceptor = axiosInstance.interceptors.response.use(
      (response) => {
        // Xóa lỗi khi request thành công
        if (error) {
          setError(null);
          setShowError(false);
        }
        return response;
      },
      (err: AxiosError) => {
        if (err.response?.status === 401) {
          setError('Phiên đăng nhập đã hết hạn. Đang làm mới...');
          setShowError(true);
          
          // Tự động ẩn sau thời gian cấu hình
          setTimeout(() => setShowError(false), TOKEN_CONFIG.ERROR_DISPLAY_DURATION);
        }
        return Promise.reject(err);
      }
    );

    return () => {
      axiosInstance.interceptors.response.eject(interceptor);
    };
  }, [isAuthenticated, error]);

  if (!showError || !error) return null;

  return (
    <div className="fixed top-4 right-4 z-[9999] animate-slideIn">
      <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded shadow-lg max-w-md">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <p className="text-sm text-yellow-700">{error}</p>
          </div>
          <button
            onClick={() => setShowError(false)}
            className="ml-auto pl-3"
          >
            <svg className="h-4 w-4 text-yellow-400 hover:text-yellow-600" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>
        </div>
      </div>
      <style>{`
        @keyframes slideIn {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        .animate-slideIn {
          animation: slideIn 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};
