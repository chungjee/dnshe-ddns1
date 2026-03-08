import apiClient from './api'

export interface LoginParams {
  username: string
  password: string
}

export interface RegisterParams {
  username: string
  password: string
  realName: string
  userType: string
  email?: string
  phone?: string
}

export const authService = {
  login: async (params: LoginParams) => {
    const response = await apiClient.post('/auth/login', params)
    return response.data
  },

  register: async (params: RegisterParams) => {
    const response = await apiClient.post('/auth/register', params)
    return response.data
  },

  refreshToken: async () => {
    const response = await apiClient.post('/auth/refresh')
    return response.data
  },
}

export const userService = {
  findAll: async (params?: { page?: number; limit?: number; userType?: string; keyword?: string }) => {
    const response = await apiClient.get('/users', { params })
    return response.data
  },

  findOne: async (id: number) => {
    const response = await apiClient.get(`/users/${id}`)
    return response.data
  },

  create: async (data: any) => {
    const response = await apiClient.post('/users', data)
    return response.data
  },

  update: async (id: number, data: any) => {
    const response = await apiClient.put(`/users/${id}`, data)
    return response.data
  },

  remove: async (id: number) => {
    const response = await apiClient.delete(`/users/${id}`)
    return response.data
  },
}
