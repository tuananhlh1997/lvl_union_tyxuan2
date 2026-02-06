// Lấy hostname từ URL hiện tại để hiển thị server đang chạy
const getServerInfo = () => {
  if (typeof window !== 'undefined') {
    const hostname = window.location.hostname;
    const port = window.location.port;
    return `${hostname}${port ? ':' + port : ''}`;
  }
  return 'Unknown';
}

export const APP_VERSION = {
  version: '1.0.25',
  buildDate: '2026-02-06',
  copyright: '© IT HR B Team',
  fullText: 'Version 1.0.25 | © IT HR B Team',
  getServerInfo
}
