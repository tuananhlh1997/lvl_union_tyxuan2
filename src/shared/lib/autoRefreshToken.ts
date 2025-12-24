import { http } from './http'

let refreshInterval: NodeJS.Timeout | null = null

export const startAutoRefresh = () => {
  const token = localStorage.getItem('access_token')
  if (!token) return

  try {
    const decoded = JSON.parse(atob(token.split('.')[1]))
    const expiresIn = decoded.exp * 1000 - Date.now()
    const refreshTime = expiresIn - 60000 // Refresh 1 phút trước khi hết hạn

    if (refreshInterval) clearInterval(refreshInterval)

    if (refreshTime > 0) {
      refreshInterval = setTimeout(() => {
        autoRefreshToken()
      }, refreshTime)
    }
  } catch (err) {
    console.error('Error starting auto refresh:', err)
  }
}

const autoRefreshToken = async () => {
  try {
    const refreshToken = localStorage.getItem('refresh_token')
    if (!refreshToken) return

    const response = await http.post('/Auth/refresh', { refreshToken })
    const { accessToken, refreshToken: newRefreshToken } = response.data.data

    localStorage.setItem('access_token', accessToken)
    localStorage.setItem('refresh_token', newRefreshToken)

    startAutoRefresh()
  } catch (err) {
    console.error('Auto refresh failed:', err)
  }
}

export const stopAutoRefresh = () => {
  if (refreshInterval) clearInterval(refreshInterval)
}
