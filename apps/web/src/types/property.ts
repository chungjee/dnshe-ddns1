export interface Campus {
  id: number
  code: string
  name: string
  address?: string
  status: 'active' | 'inactive'
  createdAt?: string
  updatedAt?: string
}

export interface Building {
  id: number
  campusId: number
  code: string
  name: string
  address?: string
  floors: number
  status: 'active' | 'inactive'
  campus?: Campus
  createdAt?: string
  updatedAt?: string
}

export interface Floor {
  id: number
  buildingId: number
  floorNumber: number
  roomCount?: number
  status: 'active' | 'inactive'
  building?: Building
  createdAt?: string
  updatedAt?: string
}

export interface Room {
  id: number
  buildingId: number
  floorId: number
  roomNumber: string
  name?: string
  area?: number
  type: 'office' | 'dormitory' | 'commercial' | 'other'
  status: 'available' | 'occupied' | 'maintenance'
  floor?: Floor
  building?: Building
  createdAt?: string
  updatedAt?: string
}

export interface PaginationResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
}

export interface PaginationParams {
  page?: number
  limit?: number
  keyword?: string
}
