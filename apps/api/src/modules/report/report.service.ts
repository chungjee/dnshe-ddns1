import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Room } from '../room/entities/room.entity';
import { Contract } from '../contract/entities/contract.entity';
import { User } from '../user/entities/user.entity';
import { Allocation } from '../allocation/entities/allocation.entity';
import { Campus } from '../campus/entities/campus.entity';
import { Building } from '../building/entities/building.entity';
import { WorkOrder } from '../work-order/entities/work-order.entity';
import {
  HousingUtilizationQueryDto,
  RevenueQueryDto,
  MaintenanceQueryDto,
  ContractsQueryDto,
  OccupancyQueryDto,
} from './dto/report.dto';
import {
  HousingUtilizationResponse,
  RevenueResponse,
  MaintenanceResponse,
  ContractsResponse,
  OccupancyResponse,
  StatItem,
  ChartData,
} from './dto/report-response.dto';

@Injectable()
export class ReportService {
  constructor(
    @InjectRepository(Room)
    private roomRepository: Repository<Room>,
    @InjectRepository(Contract)
    private contractRepository: Repository<Contract>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Allocation)
    private allocationRepository: Repository<Allocation>,
    @InjectRepository(Campus)
    private campusRepository: Repository<Campus>,
    @InjectRepository(Building)
    private buildingRepository: Repository<Building>,
    @InjectRepository(WorkOrder)
    private workOrderRepository: Repository<WorkOrder>,
  ) {}

  async getHousingUtilization(query: HousingUtilizationQueryDto): Promise<HousingUtilizationResponse> {
    const { campusId, buildingId, usageType } = query;

    const queryBuilder = this.roomRepository.createQueryBuilder('room')
      .leftJoinAndSelect('room.campus', 'campus')
      .leftJoinAndSelect('room.building', 'building');

    if (campusId) {
      queryBuilder.andWhere('room.campusId = :campusId', { campusId });
    }
    if (buildingId) {
      queryBuilder.andWhere('room.buildingId = :buildingId', { buildingId });
    }
    if (usageType) {
      queryBuilder.andWhere('room.usageType = :usageType', { usageType });
    }

    const rooms = await queryBuilder.getMany();

    const totalRooms = rooms.length;
    const occupiedRooms = rooms.filter(r => r.status === 'occupied').length;
    const availableRooms = rooms.filter(r => r.status === 'available').length;
    const utilizationRate = totalRooms > 0 ? (occupiedRooms / totalRooms) * 100 : 0;

    const campusStats = this.groupBy(rooms, 'campusId');
    const byCampus: StatItem[] = Object.entries(campusStats).map(([campusId, roomList]) => {
      const occupied = roomList.filter(r => r.status === 'occupied').length;
      return {
        label: roomList[0]?.campus?.name || `校区${campusId}`,
        value: occupied,
        percentage: totalRooms > 0 ? (occupied / totalRooms) * 100 : 0,
      };
    });

    const buildingStats = this.groupBy(rooms, 'buildingId');
    const byBuilding: StatItem[] = Object.entries(buildingStats).map(([buildingId, roomList]) => {
      const occupied = roomList.filter(r => r.status === 'occupied').length;
      return {
        label: roomList[0]?.building?.name || `楼栋${buildingId}`,
        value: occupied,
        percentage: totalRooms > 0 ? (occupied / totalRooms) * 100 : 0,
      };
    });

    const usageTypeStats = this.groupBy(rooms, 'usageType');
    const byUsageType: StatItem[] = Object.entries(usageTypeStats).map(([type, roomList]) => {
      const occupied = roomList.filter(r => r.status === 'occupied').length;
      return {
        label: this.getUsageTypeLabel(type),
        value: occupied,
        percentage: totalRooms > 0 ? (occupied / totalRooms) * 100 : 0,
      };
    });

    return {
      summary: { totalRooms, occupiedRooms, availableRooms, utilizationRate },
      byCampus,
      byBuilding,
      byUsageType,
      chartData: {
        campusChart: {
          labels: byCampus.map(i => i.label),
          data: byCampus.map(i => i.value),
          datasetLabel: '入住房间数',
        },
        buildingChart: {
          labels: byBuilding.map(i => i.label),
          data: byBuilding.map(i => i.value),
          datasetLabel: '入住房间数',
        },
        usageTypeChart: {
          labels: byUsageType.map(i => i.label),
          data: byUsageType.map(i => i.value),
          datasetLabel: '入住房间数',
        },
      },
      details: rooms.map(r => ({
        roomNumber: r.roomNumber,
        roomName: r.roomName,
        campus: r.campus?.name,
        building: r.building?.name,
        usageType: this.getUsageTypeLabel(r.usageType),
        status: r.status,
        area: r.area,
      })),
    };
  }

  async getRevenue(query: RevenueQueryDto): Promise<RevenueResponse> {
    const { startDate, endDate, commercialId } = query;

    const queryBuilder = this.contractRepository.createQueryBuilder('contract')
      .leftJoinAndSelect('contract.room', 'room')
      .where('contract.status = :status', { status: 'active' });

    if (startDate && endDate) {
      queryBuilder.andWhere('contract.startDate BETWEEN :startDate AND :endDate', { startDate, endDate });
    }
    if (commercialId) {
      queryBuilder.andWhere('contract.roomId = :commercialId', { commercialId });
    }

    const contracts = await queryBuilder.getMany();

    const totalRevenue = contracts.reduce((sum, c) => sum + Number(c.rentAmount), 0);
    const monthlyRevenue = contracts
      .filter(c => c.rentFrequency === 'monthly')
      .reduce((sum, c) => sum + Number(c.rentAmount), 0);
    const yearlyRevenue = contracts
      .filter(c => c.rentFrequency === 'yearly')
      .reduce((sum, c) => sum + Number(c.rentAmount), 0);

    const monthStats: Record<string, number> = {};
    contracts.forEach(c => {
      const month = new Date(c.startDate).toISOString().slice(0, 7);
      const amount = c.rentFrequency === 'monthly' ? Number(c.rentAmount) : Number(c.rentAmount) / 12;
      monthStats[month] = (monthStats[month] || 0) + amount;
    });

    const byMonth: StatItem[] = Object.entries(monthStats)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, amount]) => ({
        label: month,
        value: Math.round(amount * 100) / 100,
      }));

    const roomStats: Record<number, number> = {};
    contracts.forEach(c => {
      roomStats[c.roomId] = (roomStats[c.roomId] || 0) + Number(c.rentAmount);
    });

    const byRoom: StatItem[] = Object.entries(roomStats).map(([roomId, amount]) => ({
      label: `房间${roomId}`,
      value: Math.round(amount * 100) / 100,
    }));

    return {
      summary: {
        totalRevenue: Math.round(totalRevenue * 100) / 100,
        monthlyRevenue: Math.round(monthlyRevenue * 100) / 100,
        yearlyRevenue: Math.round(yearlyRevenue * 100) / 100,
        contractCount: contracts.length,
      },
      byMonth,
      byRoom,
      chartData: {
        monthlyTrend: {
          labels: byMonth.map(i => i.label),
          data: byMonth.map(i => i.value),
          datasetLabel: '月收入',
        },
        roomRevenue: {
          labels: byRoom.map(i => i.label),
          data: byRoom.map(i => i.value),
          datasetLabel: '房间收入',
        },
      },
      details: contracts.map(c => ({
        contractId: c.id,
        tenantName: c.tenantName,
        roomNumber: c.room?.roomNumber,
        rentAmount: c.rentAmount,
        rentFrequency: c.rentFrequency,
        startDate: c.startDate,
        endDate: c.endDate,
      })),
    };
  }

  async getMaintenance(query: MaintenanceQueryDto): Promise<MaintenanceResponse> {
    const { startDate, endDate, status, priority } = query;

    const queryBuilder = this.workOrderRepository.createQueryBuilder('workOrder');

    if (status) {
      queryBuilder.andWhere('workOrder.status = :status', { status });
    }
    if (priority) {
      queryBuilder.andWhere('workOrder.priority = :priority', { priority });
    }
    if (startDate && endDate) {
      queryBuilder.andWhere('workOrder.createdAt BETWEEN :startDate AND :endDate', { startDate, endDate });
    }

    const workOrders = await queryBuilder.getMany();

    const totalOrders = workOrders.length;
    const pendingOrders = workOrders.filter(o => o.status === 'pending').length;
    const processingOrders = workOrders.filter(o => o.status === 'processing').length;
    const completedOrders = workOrders.filter(o => o.status === 'completed' || o.status === 'closed').length;
    const cancelledOrders = workOrders.filter(o => o.status === 'cancelled').length;

    const completedWithTime = workOrders.filter(o => o.completedAt && o.createdAt);
    let avgCompletionDays = 0;
    if (completedWithTime.length > 0) {
      const totalDays = completedWithTime.reduce((sum, o) => {
        const created = new Date(o.createdAt);
        const completed = new Date(o.completedAt);
        return sum + (completed.getTime() - created.getTime()) / (1000 * 60 * 60 * 24);
      }, 0);
      avgCompletionDays = Math.round((totalDays / completedWithTime.length) * 100) / 100;
    }

    const byStatus: StatItem[] = [
      { label: '待处理', value: pendingOrders, percentage: totalOrders > 0 ? (pendingOrders / totalOrders) * 100 : 0 },
      { label: '处理中', value: processingOrders, percentage: totalOrders > 0 ? (processingOrders / totalOrders) * 100 : 0 },
      { label: '已完成', value: completedOrders, percentage: totalOrders > 0 ? (completedOrders / totalOrders) * 100 : 0 },
      { label: '已取消', value: cancelledOrders, percentage: totalOrders > 0 ? (cancelledOrders / totalOrders) * 100 : 0 },
    ];

    const priorityStats: Record<string, number> = {};
    workOrders.forEach(o => {
      priorityStats[o.priority] = (priorityStats[o.priority] || 0) + 1;
    });
    const byPriority: StatItem[] = Object.entries(priorityStats).map(([p, count]) => ({
      label: this.getPriorityLabel(p),
      value: count,
      percentage: totalOrders > 0 ? (count / totalOrders) * 100 : 0,
    }));

    const dateStats: Record<string, number> = {};
    workOrders.forEach(o => {
      const date = new Date(o.createdAt).toISOString().slice(0, 10);
      dateStats[date] = (dateStats[date] || 0) + 1;
    });
    const byDate: StatItem[] = Object.entries(dateStats)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, count]) => ({
        label: date,
        value: count,
      }));

    return {
      summary: {
        totalOrders,
        pendingOrders,
        processingOrders,
        completedOrders,
        avgCompletionDays,
      },
      byStatus,
      byPriority,
      chartData: {
        statusChart: {
          labels: byStatus.map(i => i.label),
          data: byStatus.map(i => i.value),
          datasetLabel: '工单状态',
        },
        priorityChart: {
          labels: byPriority.map(i => i.label),
          data: byPriority.map(i => i.value),
          datasetLabel: '优先级',
        },
        trendChart: {
          labels: byDate.map(i => i.label),
          data: byDate.map(i => i.value),
          datasetLabel: '趋势',
        },
      },
      details: workOrders.map(o => ({
        orderId: o.id,
        orderNumber: o.orderNumber,
        title: o.title,
        status: o.status,
        priority: o.priority,
        reporterName: o.reporterName,
        handlerName: o.handlerName,
        createdAt: o.createdAt,
        completedAt: o.completedAt,
      })),
    };
  }

  async getContracts(query: ContractsQueryDto): Promise<ContractsResponse> {
    const { status, expiringDays = 30 } = query;

    const queryBuilder = this.contractRepository.createQueryBuilder('contract')
      .leftJoinAndSelect('contract.room', 'room');

    if (status) {
      queryBuilder.andWhere('contract.status = :status', { status });
    }

    const contracts = await queryBuilder.getMany();

    const now = new Date();
    const expiringDate = new Date();
    expiringDate.setDate(expiringDate.getDate() + expiringDays);

    const expiringContracts = contracts.filter(c => {
      const endDate = new Date(c.endDate);
      return c.status === 'active' && endDate <= expiringDate && endDate >= now;
    });

    const expiredContracts = contracts.filter(c => {
      const endDate = new Date(c.endDate);
      return c.status === 'active' && endDate < now;
    });

    const activeContracts = contracts.filter(c => c.status === 'active').length;

    const byStatus: StatItem[] = [
      { label: '生效中', value: activeContracts },
      { label: '即将到期', value: expiringContracts.length },
      { label: '已过期', value: expiredContracts.length },
      { label: '已终止', value: contracts.filter(c => c.status === 'terminated').length },
    ];

    return {
      summary: {
        totalContracts: contracts.length,
        activeContracts,
        expiringContracts: expiringContracts.length,
        expiredContracts: expiredContracts.length,
      },
      byStatus,
      expiringList: expiringContracts.map(c => ({
        contractId: c.id,
        tenantName: c.tenantName,
        roomNumber: c.room?.roomNumber,
        endDate: c.endDate,
        daysUntilExpiry: Math.ceil((new Date(c.endDate).getTime() - now.getTime()) / (1000 * 60 * 60 * 24)),
      })),
      chartData: {
        statusChart: {
          labels: byStatus.map(i => i.label),
          data: byStatus.map(i => i.value),
          datasetLabel: '合同状态',
        },
      },
      details: contracts.map(c => ({
        contractId: c.id,
        tenantName: c.tenantName,
        tenantPhone: c.tenantPhone,
        roomNumber: c.room?.roomNumber,
        status: c.status,
        startDate: c.startDate,
        endDate: c.endDate,
        rentAmount: c.rentAmount,
      })),
    };
  }

  async getOccupancy(query: OccupancyQueryDto): Promise<OccupancyResponse> {
    const { deptId, userType } = query;

    const queryBuilder = this.allocationRepository.createQueryBuilder('allocation')
      .leftJoinAndSelect('allocation.occupant', 'user')
      .leftJoinAndSelect('allocation.room', 'room');

    if (deptId) {
      queryBuilder.andWhere('user.departmentId = :deptId', { deptId });
    }
    if (userType) {
      queryBuilder.andWhere('user.userType = :userType', { userType });
    }

    const allocations = await queryBuilder.getMany();
    const occupantsMap = new Map<number, any>();
    
    allocations.forEach(a => {
      if (a.occupant && !occupantsMap.has(a.occupant.id)) {
        occupantsMap.set(a.occupant.id, a.occupant);
      }
    });
    
    const occupants = Array.from(occupantsMap.values());

    const facultyCount = occupants.filter(u => u.userType === 'faculty').length;
    const studentCount = occupants.filter(u => u.userType === 'student').length;
    const staffCount = occupants.filter(u => u.userType === 'staff').length;

    const deptStats: Record<string, number> = {};
    occupants.forEach(u => {
      const deptName = u.departmentName || '未分配部门';
      deptStats[deptName] = (deptStats[deptName] || 0) + 1;
    });

    const byDepartment: StatItem[] = Object.entries(deptStats).map(([name, count]) => ({
      label: name,
      value: count,
      percentage: occupants.length > 0 ? (count / occupants.length) * 100 : 0,
    }));

    const byUserType: StatItem[] = [
      { label: '教职工', value: facultyCount, percentage: occupants.length > 0 ? (facultyCount / occupants.length) * 100 : 0 },
      { label: '学生', value: studentCount, percentage: occupants.length > 0 ? (studentCount / occupants.length) * 100 : 0 },
      { label: '行政人员', value: staffCount, percentage: occupants.length > 0 ? (staffCount / occupants.length) * 100 : 0 },
    ];

    return {
      summary: {
        totalOccupants: occupants.length,
        facultyCount,
        studentCount,
        staffCount,
      },
      byDepartment,
      byUserType,
      chartData: {
        departmentChart: {
          labels: byDepartment.map(i => i.label),
          data: byDepartment.map(i => i.value),
          datasetLabel: '部门人数',
        },
        userTypeChart: {
          labels: byUserType.map(i => i.label),
          data: byUserType.map(i => i.value),
          datasetLabel: '用户类型',
        },
      },
      details: occupants.map(u => ({
        userId: u.id,
        realName: u.realName,
        userType: this.getUserTypeLabel(u.userType),
        department: u.departmentName,
        email: u.email,
        phone: u.phone,
      })),
    };
  }

  private groupBy<T extends Record<string, any>>(array: T[], key: keyof T): Record<string, T[]> {
    return array.reduce((result, item) => {
      const groupKey = String(item[key]);
      if (!result[groupKey]) {
        result[groupKey] = [];
      }
      result[groupKey].push(item);
      return result;
    }, {} as Record<string, T[]>);
  }

  private getUsageTypeLabel(type: string): string {
    const labels: Record<string, string> = {
      staff_housing: '教职工住房',
      dormitory: '学生宿舍',
      office: '办公用房',
      commercial: '商业用房',
      other: '其他',
    };
    return labels[type] || type;
  }

  private getUserTypeLabel(type: string): string {
    const labels: Record<string, string> = {
      faculty: '教职工',
      student: '学生',
      staff: '行政人员',
      admin: '管理员',
    };
    return labels[type] || type;
  }

  private getPriorityLabel(type: string): string {
    const labels: Record<string, string> = {
      low: '低',
      medium: '中',
      high: '高',
      urgent: '紧急',
    };
    return labels[type] || type;
  }
}
