import { http } from './http'

http.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token')

    if (token && token !== 'undefined') {
      config.headers.Authorization = `Bearer ${token}`
    }

    return config
  },
  (error) => Promise.reject(error)
)
