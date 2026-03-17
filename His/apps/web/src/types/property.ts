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
  buildingType: 'dormitory' | 'office' | 'commercial' | 'other'
  totalFloors: number
  totalRooms?: number
  area?: number
  yearBuilt?: number
  floorPlanId?: number
  status?: 'active' | 'inactive'
  campus?: Campus
  createdAt?: string
  updatedAt?: string
}

export interface Floor {
  id: number
  buildingId: number
  floorNumber: number
  area?: number
  roomCount?: number
  floorPlanImage?: string
  status?: 'active' | 'inactive'
  building?: Building
  createdAt?: string
  updatedAt?: string
}

export interface Room {
  id: number
  campusId: number
  buildingId: number
  floorId: number
  roomNumber: string
  roomName?: string
  roomType: 'standard' | 'suite' | 'single' | 'double' | 'lab' | 'classroom' | 'office' | 'commercial'
  usageType: 'staff_housing' | 'dormitory' | 'office' | 'commercial' | 'other'
  area?: number
  status: 'available' | 'occupied' | 'maintenance' | 'reserved'
  currentOccupantId?: number
  floorPlanX?: number
  floorPlanY?: number
  floorPlanWidth?: number
  floorPlanHeight?: number
  floor?: Floor
  building?: Building
  campus?: Campus
  deletedAt?: string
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
  svgContent?: string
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
  roomId?: number
  regionType: 'polygon' | 'rect'
  coordinates: any
  label: string
}

export interface Repair {
  id: number
  roomId?: number
  applicantId: number
  title: string
  description: string
  status: 'pending' | 'assigned' | 'in_progress' | 'completed' | 'cancelled'
  assignedTo?: number
  priority: 'low' | 'medium' | 'high'
  createdAt: string
  completedAt?: string
  room?: Room
  applicant?: User
  assignee?: User
}

export interface WorkOrder {
  id: number
  repairId?: number
  title: string
  description: string
  assignedTo: number
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled'
  priority: 'low' | 'medium' | 'high'
  dueDate?: string
  completedAt?: string
  assignee?: User
}

export interface Allocation {
  id: number
  roomId: number
  occupantId: number
  occupantType: 'faculty' | 'student' | 'staff'
  startDate: string
  endDate?: string
  status: 'active' | 'completed' | 'terminated'
  room?: Room
  occupant?: User
}

export interface Report {
  id: number
  reportType: 'utilization' | 'revenue' | 'work-orders' | 'contracts' | 'personnel'
  title: string
  generatedAt: string
  data: any
  fileUrl?: string
}

export interface Role {
  id: number
  code: string
  name: string
  permissions: string[]
  createdAt?: string
  updatedAt?: string
}