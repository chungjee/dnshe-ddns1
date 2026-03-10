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

export interface StaffHousing {
  id: number
  roomId: number
  employeeId: number
  housingType: 'transit' | 'welfare'
  rentStandard?: number
  startDate: string
  endDate: string
  status: 'active' | 'expired' | 'terminated'
  room?: Room
  employee?: User
  createdAt?: string
  updatedAt?: string
}

export interface Dormitory {
  id: number
  roomId: number
  bedCount: number
  occupiedBeds: number
  genderLimit?: 'male' | 'female' | 'mixed'
  departmentId?: number
  gradeLimit?: string
  room?: Room
  createdAt?: string
  updatedAt?: string
}

export interface Office {
  id: number
  roomId: number
  departmentId: number
  usagePurpose: string
  areaVerified?: boolean
  room?: Room
  department?: Department
  createdAt?: string
  updatedAt?: string
}

export interface Commercial {
  id: number
  roomId: number
  contractId: number
  tenantName: string
  rentAmount: number
  rentFrequency: 'monthly' | 'quarterly' | 'yearly'
  depositAmount?: number
  startDate: string
  endDate: string
  room?: Room
  contract?: Contract
  createdAt?: string
  updatedAt?: string
}

export interface User {
  id: number
  username: string
  realName: string
  email?: string
  phone?: string
  userType: 'faculty' | 'student' | 'staff' | 'admin'
  departmentId?: number
  status: 'active' | 'inactive'
  department?: Department
  createdAt?: string
  updatedAt?: string
}

export interface Department {
  id: number
  name: string
  code: string
  parentDepartmentId?: number
  status: 'active' | 'inactive'
  createdAt?: string
  updatedAt?: string
}

export interface Contract {
  id: number
  roomId: number
  tenantName: string
  tenantIdCard: string
  tenantPhone: string
  rentAmount: number
  rentFrequency: 'monthly' | 'quarterly' | 'yearly'
  depositAmount: number
  startDate: string
  endDate: string
  status: 'active' | 'expired' | 'terminated'
  signedDate: string
  contractFile?: string
  room?: Room
  createdAt?: string
  updatedAt?: string
}

export interface Application {
  id: number
  applicantId: number
  applicantType: 'faculty' | 'student'
  roomTypeWanted: string
  reason: string
  status: 'pending' | 'approved' | 'rejected'
  appliedRoomId?: number
  appliedAt: string
  reviewedBy?: number
  reviewedAt?: string
  room?: Room
  applicant?: User
  reviewer?: User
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

export interface VisualizationData {
  id: number
  scopeType: 'campus' | 'building' | 'floor'
  scopeId: number
  planType: 'dxf' | 'svg' | 'image'
  filePath: string
  thumbnailPath?: string
  scale?: number
  offsetX?: number
  offsetY?: number
  viewMode: 'svg' | 'map' | 'both'
}

export interface PlanElement {
  id: number
  floorPlanId: number
  elementType: 'wall' | 'door' | 'window' | 'room' | 'furniture'
  layerName?: string
  coordinates: any
  properties: any
  source: 'dxf' | 'manual'
}

export interface PlanRegion {
  id: number
  floorPlanId: number
  roomId: number
  regionType: 'polygon' | 'rect'
  coordinates: any
  label: string
}