import apiClient from './api'
import type { Campus, Building, Floor, Room, PaginationResponse, PaginationParams, StaffHousing, Dormitory, Office, Commercial, User, Contract, Department, Application, Repair, WorkOrder, Allocation, Role } from '../types/property'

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

export const campusService = {
  findAll: async (params?: PaginationParams) => {
    const response = await apiClient.get<PaginationResponse<Campus>>('/campuses', { 
      params: { 
        page: params?.page ? Number(params.page) : 1, 
        limit: params?.limit ? Number(params.limit) : 10 
      } 
    })
    return response.data
  },

  findOne: async (id: number) => {
    const response = await apiClient.get<Campus>(`/campuses/${id}`)
    return response.data
  },

  create: async (data: Omit<Campus, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await apiClient.post<Campus>('/campuses', data)
    return response.data
  },

  update: async (id: number, data: Partial<Campus>) => {
    const response = await apiClient.put<Campus>(`/campuses/${id}`, data)
    return response.data
  },

  remove: async (id: number) => {
    const response = await apiClient.delete(`/campuses/${id}`)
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

export const staffHousingService = {
  findAll: async (params?: PaginationParams & { employeeId?: number; roomId?: number }) => {
    const response = await apiClient.get<PaginationResponse<StaffHousing>>('/staff-housing', { params })
    return response.data
  },

  findOne: async (id: number) => {
    const response = await apiClient.get<StaffHousing>(`/staff-housing/${id}`)
    return response.data
  },

  create: async (data: Omit<StaffHousing, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await apiClient.post<StaffHousing>('/staff-housing', data)
    return response.data
  },

  update: async (id: number, data: Partial<StaffHousing>) => {
    const response = await apiClient.put<StaffHousing>(`/staff-housing/${id}`, data)
    return response.data
  },

  remove: async (id: number) => {
    const response = await apiClient.delete(`/staff-housing/${id}`)
    return response.data
  },
}

export const dormitoryService = {
  findAll: async (params?: PaginationParams & { roomId?: number; departmentId?: number }) => {
    const response = await apiClient.get<PaginationResponse<Dormitory>>('/dormitory', { params })
    return response.data
  },

  findOne: async (id: number) => {
    const response = await apiClient.get<Dormitory>(`/dormitory/${id}`)
    return response.data
  },

  create: async (data: Omit<Dormitory, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await apiClient.post<Dormitory>('/dormitory', data)
    return response.data
  },

  update: async (id: number, data: Partial<Dormitory>) => {
    const response = await apiClient.put<Dormitory>(`/dormitory/${id}`, data)
    return response.data
  },

  remove: async (id: number) => {
    const response = await apiClient.delete(`/dormitory/${id}`)
    return response.data
  },
}

export const officeService = {
  findAll: async (params?: PaginationParams & { roomId?: number; departmentId?: number }) => {
    const response = await apiClient.get<PaginationResponse<Office>>('/offices', { params })
    return response.data
  },

  findOne: async (id: number) => {
    const response = await apiClient.get<Office>(`/offices/${id}`)
    return response.data
  },

  create: async (data: Omit<Office, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await apiClient.post<Office>('/offices', data)
    return response.data
  },

  update: async (id: number, data: Partial<Office>) => {
    const response = await apiClient.put<Office>(`/offices/${id}`, data)
    return response.data
  },

  remove: async (id: number) => {
    const response = await apiClient.delete(`/offices/${id}`)
    return response.data
  },
}

export const commercialService = {
  findAll: async (params?: PaginationParams & { roomId?: number; tenantName?: string }) => {
    const response = await apiClient.get<PaginationResponse<Commercial>>('/commercial', { params })
    return response.data
  },

  findOne: async (id: number) => {
    const response = await apiClient.get<Commercial>(`/commercial/${id}`)
    return response.data
  },

  create: async (data: Omit<Commercial, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await apiClient.post<Commercial>('/commercial', data)
    return response.data
  },

  update: async (id: number, data: Partial<Commercial>) => {
    const response = await apiClient.put<Commercial>(`/commercial/${id}`, data)
    return response.data
  },

  remove: async (id: number) => {
    const response = await apiClient.delete(`/commercial/${id}`)
    return response.data
  },
}

export const contractService = {
  findAll: async (params?: PaginationParams & { roomId?: number; status?: string }) => {
    const response = await apiClient.get<PaginationResponse<Contract>>('/contracts', { params })
    return response.data
  },

  findOne: async (id: number) => {
    const response = await apiClient.get<Contract>(`/contracts/${id}`)
    return response.data
  },

  create: async (data: Omit<Contract, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await apiClient.post<Contract>('/contracts', data)
    return response.data
  },

  update: async (id: number, data: Partial<Contract>) => {
    const response = await apiClient.put<Contract>(`/contracts/${id}`, data)
    return response.data
  },

  remove: async (id: number) => {
    const response = await apiClient.delete(`/contracts/${id}`)
    return response.data
  },
}

export const applicationService = {
  findAll: async (params?: PaginationParams & { applicantId?: number; status?: string }) => {
    const response = await apiClient.get<PaginationResponse<Application>>('/applications', { params })
    return response.data
  },

  findOne: async (id: number) => {
    const response = await apiClient.get<Application>(`/applications/${id}`)
    return response.data
  },

  create: async (data: Omit<Application, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await apiClient.post<Application>('/applications', data)
    return response.data
  },

  update: async (id: number, data: Partial<Application>) => {
    const response = await apiClient.put<Application>(`/applications/${id}`, data)
    return response.data
  },

  remove: async (id: number) => {
    const response = await apiClient.delete(`/applications/${id}`)
    return response.data
  },
}

export const repairService = {
  findAll: async (params?: PaginationParams & { status?: string; roomId?: number }) => {
    const response = await apiClient.get<PaginationResponse<Repair>>('/repairs', { params })
    return response.data
  },

  findOne: async (id: number) => {
    const response = await apiClient.get<Repair>(`/repairs/${id}`)
    return response.data
  },

  create: async (data: Omit<Repair, 'id' | 'createdAt'>) => {
    const response = await apiClient.post<Repair>('/repairs', data)
    return response.data
  },

  update: async (id: number, data: Partial<Repair>) => {
    const response = await apiClient.put<Repair>(`/repairs/${id}`, data)
    return response.data
  },

  remove: async (id: number) => {
    const response = await apiClient.delete(`/repairs/${id}`)
    return response.data
  },

  assign: async (id: number, assignedTo: number) => {
    const response = await apiClient.post<Repair>(`/repairs/${id}/assign`, { assignedTo })
    return response.data
  },

  complete: async (id: number, resolution: string) => {
    const response = await apiClient.post<Repair>(`/repairs/${id}/complete`, { resolution })
    return response.data
  },
}

export const workOrderService = {
  findAll: async (params?: PaginationParams & { status?: string }) => {
    const response = await apiClient.get<PaginationResponse<WorkOrder>>('/work-orders', { params })
    return response.data
  },

  findOne: async (id: number) => {
    const response = await apiClient.get<WorkOrder>(`/work-orders/${id}`)
    return response.data
  },

  create: async (data: Omit<WorkOrder, 'id' | 'createdAt'>) => {
    const response = await apiClient.post<WorkOrder>('/work-orders', data)
    return response.data
  },

  update: async (id: number, data: Partial<WorkOrder>) => {
    const response = await apiClient.put<WorkOrder>(`/work-orders/${id}`, data)
    return response.data
  },

  remove: async (id: number) => {
    const response = await apiClient.delete(`/work-orders/${id}`)
    return response.data
  },
}

export const allocationService = {
  findAll: async (params?: PaginationParams & { roomId?: number; occupantId?: number }) => {
    const response = await apiClient.get<PaginationResponse<Allocation>>('/allocations', { params })
    return response.data
  },

  findOne: async (id: number) => {
    const response = await apiClient.get<Allocation>(`/allocations/${id}`)
    return response.data
  },

  create: async (data: Omit<Allocation, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await apiClient.post<Allocation>('/allocations', data)
    return response.data
  },

  update: async (id: number, data: Partial<Allocation>) => {
    const response = await apiClient.put<Allocation>(`/allocations/${id}`, data)
    return response.data
  },

  remove: async (id: number) => {
    const response = await apiClient.delete(`/allocations/${id}`)
    return response.data
  },

  updateStatus: async (id: number, status: string) => {
    const response = await apiClient.post<Allocation>(`/allocations/${id}/status`, { status })
    return response.data
  },
}

export const roleService = {
  findAll: async (params?: PaginationParams) => {
    const response = await apiClient.get<PaginationResponse<Role>>('/roles', { params })
    return response.data
  },

  findOne: async (id: number) => {
    const response = await apiClient.get<Role>(`/roles/${id}`)
    return response.data
  },

  create: async (data: Omit<Role, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await apiClient.post<Role>('/roles', data)
    return response.data
  },

  update: async (id: number, data: Partial<Role>) => {
    const response = await apiClient.put<Role>(`/roles/${id}`, data)
    return response.data
  },

  remove: async (id: number) => {
    const response = await apiClient.delete(`/roles/${id}`)
    return response.data
  },
}

// Export types separately to avoid conflicts
export type {
  Campus,
  Building,
  Floor,
  Room,
  StaffHousing,
  Dormitory,
  Office,
  Commercial,
  User,
  Contract,
  Department,
  Application,
  Repair,
  WorkOrder,
  Allocation,
  Role,
  PaginationResponse,
  PaginationParams
}