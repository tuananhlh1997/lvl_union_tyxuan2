import { useAuthStore } from "@/modules/auth/authStore";
import { toast } from "@/components/ui/use-toast";
import axios, { AxiosError, type InternalAxiosRequestConfig, type AxiosResponse } from "axios";
import { getGlobalRefreshPromise, setGlobalRefreshPromise } from "@/shared/refreshState";

let navigateAction: ((path: string) => void) | null = null;
export const setNavigate = (fn: (path: string) => void) => {
  navigateAction = fn;
};

const BASE_URL = import.meta.env.VITE_API_URL;

// Helper function to get error message based on language
export const getErrorMessage = (error: any, fallbackMessage?: string): string => {
  const language = localStorage.getItem('language') || 'vi';
  const response = error?.response?.data;

  if (language === 'vi') {
    return response?.messageVi || response?.message || fallbackMessage || 'Có lỗi xảy ra';
  }
  return response?.message || response?.messageVi || fallbackMessage || 'An error occurred';
};

// Cache for program data
let programCache: Array<{ path: string; menu_ID: string; menu_Name: string; menu_Name_EN: string }> = [];
let isCacheFetched = false;

// Fetch program data from API
const fetchProgramData = async () => {
  if (isCacheFetched) return;
  try {
    const token = useAuthStore.getState().accessToken;
    if (!token) return;

    const response = await axios.get(`${BASE_URL}/WebMenu`, {
      withCredentials: true,
      headers: { Authorization: `Bearer ${token}` }
    });
    const menus = response.data.data || [];
    programCache = menus
      .filter((menu: any) => menu.path)
      .map((menu: any) => ({
        path: menu.path,
        menu_ID: menu.menu_ID,
        menu_Name: menu.menu_Name,
        menu_Name_EN: menu.menu_Name_EN
      }));
    isCacheFetched = true;
  } catch (error) {
    console.error('Failed to fetch program data:', error);
  }
};

// Helper function to get program code from URL
const getProgramCodeFromUrl = (url: string): string => {
  // Fetch data if not cached yet
  if (!isCacheFetched) {
    fetchProgramData();
  }

  for (const program of programCache) {
    if (url.includes(program.path)) return program.menu_ID;
  }
  return 'UNKNOWN';
};

export const axiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "*/*",
  },
  withCredentials: true,
  timeout: 30000, // 30 seconds timeout để tránh request bị treo
});

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: unknown) => void;
  reject: (reason?: any) => void;
}> = [];

const processQueue = (error: Error | null, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

axiosInstance.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const token = useAuthStore.getState().accessToken;

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Add program code to request body
    const method = config.method?.toLowerCase();
    const url = config.url || '';

    if (method && ['post', 'put', 'delete'].includes(method)) {
      if (!url.includes('login') && !url.includes('refresh') && !url.includes('web-logs') && !url.includes('WebMenu')) {
        // Map API URL to program code
        const urlMap: Record<string, string> = {
          // Category (DM)
          '/category/Certificates': 'DM-CC',
          '/category/Contract': 'DM-LHD',
          '/category/State': 'DM-QG',
          '/category/Nation': 'DM-DT',
          '/category/ComputerSkill': 'DM-CCTH',
          '/category/ForeignLanguage': 'DM-NN',
          '/category/Religion': 'DM-TG',
          '/category/Position': 'DM-CVU',
          '/category/Decided': 'DM-QD',
          '/category/Qualification': 'DM-TDCM',
          '/category/Job': 'DM-CV',
          '/category/Vacation': 'DM-LP',
          '/category/MonthHoliday': 'DM-NCNL',
          '/category/Rating': 'DM-LBB',
          '/category/RatingMoney': 'DM-BBCVU',
          '/category/CausesAccident': 'DM-TNLD',
          '/category/Education': 'DM-HV',
          // System (HT)
          '/system/user': 'HT-ND',
          '/system/program': 'HT-CT',
          '/system/permission': 'HT-PQ',
          // Human Resources (NS)
          '/person/person/Recruitment': 'NS-NS-TD',
          '/person/person/DataPerson': 'NS-NS-CNHSNS',
          '/person/DataDepartment': 'NS-CNNX',
          '/person/datadepartment/Branch': 'NS-CNNX',
          '/person/discipline/PersonDiscipline': 'NS-KLLD-NNKL',
          '/Person/MedicalRegister': 'NS-DKKCB',
          '/Person/Rating/DataCaculateRating': 'NS-BB-BBT',
          '/ListYearRating': 'NS-BB-BBCN',
          '/Person/Person/DataBlackList': 'NS-NS-DSD',
          // Union - Chức năng (CN)
          '/union/function/UnionMember': 'CN-KNDV',           // Kết nạp đoàn viên
          '/union/function/UnionReward': 'CN-KT',             // Khen thưởng
          '/union/function/UnionMidAutumnSupport': 'CN-HTTT', // Hỗ trợ trung thu
          '/union/function/UnionMoney': 'CN-LDSDP',           // Lập danh sách đoàn phí
          '/union/function/UnionChildWellStudying': 'CN-CDVHG', // Con đoàn viên học giỏi
          '/union/function/UnionVisit': 'CN-CLDV',            // Chăm lo đoàn viên (Thăm hỏi)
          '/union/function/UnionSituation': 'CN-CLDV',        // Chăm lo đoàn viên (Hoàn cảnh)
          '/union/function/UnionGoldHeartFund': 'CN-CLDV',    // Chăm lo đoàn viên (Quỹ tấm lòng vàng)
          '/union/function/UnionRating': 'CN-CLDV',           // Chăm lo đoàn viên (Bình bầu)
          '/union/function/UnionDiscipline': 'CN-KLDV',       // Kỷ luật đoàn viên
          '/union/function/UnionRelationship': 'TK-MQHHNCC',  // Mối quan hệ hôn nhân con cái
          // Union - Thống kê (TK)
          '/union/statistical/UnionList': 'TK-DSDV',          // Danh sách đoàn viên
          '/union/statistical/UnionActivities': 'TK-BCHDCD',  // Báo cáo hoạt động công đoàn
          // Báo cáo (BC)
          '/Report/DataChildSupportUnder6YearsOld': 'BC-TKTS-TCCND6T',  // Trẻ con dưới 6 tuổi
          '/Person/Person/ReportSalaryStatisticsCBCNV': 'NS-NS-TKLCBCNV',
          '/Person/RequestMagneticcardId': 'NS-DNLLTT',
          '/Person/Person/StatReqAddPersonnel/list': 'NS-NS-TKDNPSNS',
          '/Person/Person/TaxRegistrationBankCard': 'NS-NS-PDKTSTK',
          '/Person/Person/UpdateTaxBankNumber': 'NS-NS-CNMSTSTK',
        };

        let programCode = '';
        for (const [apiPath, code] of Object.entries(urlMap)) {
          if (url.includes(apiPath)) {
            programCode = code;
            break;
          }
        }

        if (programCode) {
          // Add program code to header
          config.headers['X-Action-Name'] = programCode;
        }
      }
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    if (originalRequest?.url?.includes('/auth-server/refresh')) {
      return Promise.reject(error);
    }

    // Handle Network Error (Connection Refused)
    if (!error.response && (error.code === 'ERR_NETWORK' || error.message === 'Network Error')) {
      if (!window.location.pathname.includes('/login')) {
        toast({
          title: "Mất kết nối",
          description: "Không thể kết nối đến máy chủ. Vui lòng kiểm tra lại đường truyền internet của bạn.",
          variant: "destructive",
        });

        // Get systemType BEFORE clearAuth (which resets it to 'HR')
        const currentSystemType = useAuthStore.getState().systemType;
        useAuthStore.getState().clearAuth();
        const loginPath = currentSystemType === 'CD' ? '/CD/login' : '/login';

        if (navigateAction) {
          navigateAction(loginPath);
        } else {
          window.location.href = loginPath;
        }
      }
      return Promise.reject(error);
    }

    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
      // Check both local flag and global promise
      const globalPromise = getGlobalRefreshPromise();

      if (isRefreshing || globalPromise) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return axiosInstance(originalRequest);
          })
          .catch((err) => {
            return Promise.reject(err);
          });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      // Create refresh promise
      const refreshPromise = (async () => {
        try {
          const response = await axios.post(
            `${BASE_URL}/auth-server/refreshHttps`,
            {},
            { withCredentials: true }
          );

          const newToken = response.data.data.accessToken;
          useAuthStore.getState().updateToken(newToken);
          processQueue(null, newToken);
          return newToken;
        } catch (refreshError) {
          processQueue(refreshError as Error, null);
          // Get systemType BEFORE clearAuth (which resets it to 'HR')
          const currentSystemType = useAuthStore.getState().systemType;
          useAuthStore.getState().clearAuth();
          const loginPath = currentSystemType === 'CD' ? '/CD/login' : '/login';
          if (navigateAction) {
            navigateAction(loginPath);
          } else {
            window.location.href = loginPath;
          }
          throw refreshError;
        } finally {
          isRefreshing = false;
          setGlobalRefreshPromise(null);
        }
      })();

      // Share promise with AuthProvider
      setGlobalRefreshPromise(refreshPromise);

      try {
        const newToken = await refreshPromise;
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return axiosInstance(originalRequest);
      } catch (err) {
        return Promise.reject(err);
      }
    }

    return Promise.reject(error);
  }
);
