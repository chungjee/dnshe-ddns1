import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1'

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// 请求拦截器 - 从 Zustand store 的 localStorage 获取 token
apiClient.interceptors.request.use(
  (config) => {
    try {
      const authStorage = localStorage.getItem('auth-storage')
      if (authStorage) {
        const auth = JSON.parse(authStorage)
        const token = auth.state?.token
        if (token) {
          config.headers.Authorization = `Bearer ${token}`
        }
      }
    } catch (e) {
      console.error('[API] Failed to get token from localStorage:', e)
    }
    return config
  },
  (error) => Promise.reject(error),
)

// 响应拦截器
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.warn('[API] 401 Unauthorized - Token may be invalid')
    }
    return Promise.reject(error)
  },
)

export default apiClient
