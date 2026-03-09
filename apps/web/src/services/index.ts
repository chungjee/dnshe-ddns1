import apiClient from './api'
import type { Campus, Building, Floor, Room, PaginationResponse, PaginationParams } from '../types/property'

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

export type { Campus, Building, Floor, Room, PaginationResponse, PaginationParams } from '../types/property'

export const campusService = {
  findAll: async (params?: PaginationParams) => {
    const response = await apiClient.get<PaginationResponse<Campus>>('/campus', { params })
    return response.data
  },

  findOne: async (id: number) => {
    const response = await apiClient.get<Campus>(`/campus/${id}`)
    return response.data
  },

  create: async (data: Omit<Campus, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await apiClient.post<Campus>('/campus', data)
    return response.data
  },

  update: async (id: number, data: Partial<Campus>) => {
    const response = await apiClient.put<Campus>(`/campus/${id}`, data)
    return response.data
  },

  remove: async (id: number) => {
    const response = await apiClient.delete(`/campus/${id}`)
    return response.data
  },
}

export const buildingService = {
  findAll: async (params?: PaginationParams & { campusId?: number }) => {
    const response = await apiClient.get<PaginationResponse<Building>>('/buildings', { params })
    return response.data
  },

  findOne: async (id: number) => {
    const response = await apiClient.get<Building>(`/buildings/${id}`)
    return response.data
  },

  create: async (data: Omit<Building, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await apiClient.post<Building>('/buildings', data)
    return response.data
  },

  update: async (id: number, data: Partial<Building>) => {
    const response = await apiClient.put<Building>(`/buildings/${id}`, data)
    return response.data
  },

  remove: async (id: number) => {
    const response = await apiClient.delete(`/buildings/${id}`)
    return response.data
  },
}

export const floorService = {
  findAll: async (params?: PaginationParams & { buildingId?: number }) => {
    const response = await apiClient.get<PaginationResponse<Floor>>('/floors', { params })
    return response.data
  },

  findOne: async (id: number) => {
    const response = await apiClient.get<Floor>(`/floors/${id}`)
    return response.data
  },

  create: async (data: Omit<Floor, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await apiClient.post<Floor>('/floors', data)
    return response.data
  },

  update: async (id: number, data: Partial<Floor>) => {
    const response = await apiClient.put<Floor>(`/floors/${id}`, data)
    return response.data
  },

  remove: async (id: number) => {
    const response = await apiClient.delete(`/floors/${id}`)
    return response.data
  },
}

export const roomService = {
  findAll: async (params?: PaginationParams & { buildingId?: number; floorId?: number }) => {
    const response = await apiClient.get<PaginationResponse<Room>>('/rooms', { params })
    return response.data
  },

  findOne: async (id: number) => {
    const response = await apiClient.get<Room>(`/rooms/${id}`)
    return response.data
  },

  create: async (data: Omit<Room, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await apiClient.post<Room>('/rooms', data)
    return response.data
  },

  update: async (id: number, data: Partial<Room>) => {
    const response = await apiClient.put<Room>(`/rooms/${id}`, data)
    return response.data
  },

  remove: async (id: number) => {
    const response = await apiClient.delete(`/rooms/${id}`)
    return response.data
  },
}
