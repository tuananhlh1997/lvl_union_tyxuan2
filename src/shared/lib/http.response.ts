import { http } from './http'

let isRefreshing = false
let failedQueue: Array<{ resolve: (token: string) => void; reject: (err: unknown) => void }> = []

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error)
    } else if (token) {
      prom.resolve(token)
    }
  })
  failedQueue = []
}

const logout = async () => {
  localStorage.clear()
  if (window.location.pathname !== '/login') {
    window.location.href = '/login'
  }
}

http.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    if (error.response?.status === 401 && !originalRequest._retry && !originalRequest.url?.includes('/Auth/logout') && !originalRequest.url?.includes('/Auth/refresh')) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`
            return http(originalRequest)
          })
          .catch((err) => Promise.reject(err))
      }

      originalRequest._retry = true
      isRefreshing = true

      try {
        const refreshToken = localStorage.getItem('refresh_token')
        if (!refreshToken || refreshToken === 'undefined') {
          throw new Error('No refresh token')
        }

        const response = await http.post('/Auth/refresh', { refreshToken })
        const { accessToken, refreshToken: newRefreshToken } = response.data

        if (!accessToken || !newRefreshToken) {
          throw new Error('Server did not return new tokens')
        }

        localStorage.setItem('access_token', accessToken)
        localStorage.setItem('refresh_token', newRefreshToken)

        originalRequest.headers.Authorization = `Bearer ${accessToken}`
        processQueue(null, accessToken)
        isRefreshing = false

        return http(originalRequest)
      } catch (err) {
        console.error('Token refresh failed:', err)
        processQueue(err, null)
        isRefreshing = false
        await logout()
        return Promise.reject(err)
      }
    }

    return Promise.reject(error)
  }
)
