// Lấy hostname từ URL hiện tại để hiển thị server đang chạy
const getServerInfo = () => {
  if (typeof window !== 'undefined') {
    const hostname = window.location.hostname;
    const port = window.location.port;
    return `${hostname}${port ? ':' + port : ''}`;
  }
  return 'Unknown';
}

// Version mặc định (fallback)
const DEFAULT_VERSION = {
  version: '1.0.0',
  buildDate: '',
  copyright: '© IT Team',
};

// Cache version cho từng app type
const versionCache: Record<string, typeof DEFAULT_VERSION> = {};

// Promise cache để tránh fetch nhiều lần
const fetchPromises: Record<string, Promise<typeof DEFAULT_VERSION>> = {};

/**
 * Fetch version từ server
 * @param appType - 'hr' hoặc 'cd'
 */
export const fetchVersion = (appType: 'hr' | 'cd' = 'hr'): Promise<typeof DEFAULT_VERSION> => {
  // Nếu đã cache, trả về ngay
  if (versionCache[appType]) {
    return Promise.resolve(versionCache[appType]);
  }

  // Nếu đang fetch, trả về promise đang chạy
  const existingPromise = fetchPromises[appType];
  if (existingPromise) {
    return existingPromise;
  }

  // File version tùy theo app type
  const versionFile = appType === 'cd' ? '/version-cd.json' : '/version.json';

  fetchPromises[appType] = fetch(versionFile + '?_t=' + Date.now())
    .then(res => {
      if (!res.ok) throw new Error('Failed to fetch version');
      return res.json();
    })
    .then(data => {
      versionCache[appType] = {
        version: data.version || DEFAULT_VERSION.version,
        buildDate: data.buildDate || DEFAULT_VERSION.buildDate,
        copyright: data.copyright || DEFAULT_VERSION.copyright,
      };
      return versionCache[appType];
    })
    .catch(() => {
      versionCache[appType] = DEFAULT_VERSION;
      return DEFAULT_VERSION;
    });

  return fetchPromises[appType];
};

/**
 * Lấy version từ cache (sync) - dùng cho render
 * @param appType - 'hr' hoặc 'cd'
 */
export const getVersion = (appType: 'hr' | 'cd' = 'hr') => {
  return versionCache[appType] || DEFAULT_VERSION;
};

// Tự động fetch cả 2 version khi module load (browser only)
if (typeof window !== 'undefined') {
  fetchVersion('hr');
  fetchVersion('cd');
}

/**
 * APP_VERSION object - backward compatible
 * Mặc định hiển thị HR version
 */
export const APP_VERSION = {
  get version() {
    return versionCache['hr']?.version || DEFAULT_VERSION.version;
  },
  get buildDate() {
    return versionCache['hr']?.buildDate || DEFAULT_VERSION.buildDate;
  },
  get copyright() {
    return versionCache['hr']?.copyright || DEFAULT_VERSION.copyright;
  },
  get fullText() {
    const v = versionCache['hr'] || DEFAULT_VERSION;
    return `Version ${v.version} | ${v.copyright}`;
  },
  getServerInfo,
  fetchVersion,
  getVersion,
};
