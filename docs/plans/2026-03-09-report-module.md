# Report Module Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 开发统计报表后端模块，实现 5 类统计报表（房源利用率、收入、工单、合同、人员），支持 Excel 导出、日期范围过滤、统计数据和图表数据格式。

**Architecture:** 遵循现有模块结构，创建 ReportService 处理统计逻辑，ReportController 提供 REST API，使用 TypeORM 查询聚合数据，json2csv 导出 Excel。

**Tech Stack:** NestJS, TypeORM, MySQL, class-validator, @nestjs/swagger, json2csv

---

## Task 1: 安装 json2csv 依赖

**Files:**
- Modify: `apps/api/package.json`

**Step 1: 安装依赖**

Run: `cd apps/api && pnpm add json2csv`

Expected: 安装成功

**Step 2: 安装类型定义**

Run: `cd apps/api && pnpm add -D @types/json2csv`

Expected: 安装成功

**Step 3: 提交**

```bash
git add apps/api/package.json pnpm-lock.yaml
git commit -m "feat(report): add json2csv dependency for Excel export"
```

---

## Task 2: 创建报表 DTO 文件

**Files:**
- Create: `apps/api/src/modules/report/dto/report.dto.ts`

**Step 1: 创建 DTO 文件**

```typescript
import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsEnum, IsNumber, IsDateString } from 'class-validator';
import { Type } from 'class-transformer';

// 房源利用率报表查询参数
export class HousingUtilizationQueryDto {
  @ApiProperty({ description: '校区 ID', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  campusId?: number;

  @ApiProperty({ description: '楼栋 ID', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  buildingId?: number;

  @ApiProperty({ description: '使用类型', required: false, enum: ['staff_housing', 'dormitory', 'office', 'commercial', 'other'] })
  @IsOptional()
  @IsString()
  usageType?: string;
}

// 收入报表查询参数
export class RevenueQueryDto {
  @ApiProperty({ description: '开始日期', required: false, example: '2024-01-01' })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiProperty({ description: '结束日期', required: false, example: '2024-12-31' })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiProperty({ description: '商业用房 ID', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  commercialId?: number;
}

// 工单报表查询参数
export class MaintenanceQueryDto {
  @ApiProperty({ description: '开始日期', required: false, example: '2024-01-01' })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiProperty({ description: '结束日期', required: false, example: '2024-12-31' })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiProperty({ description: '状态过滤', required: false, enum: ['pending', 'processing', 'completed', 'closed'] })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiProperty({ description: '优先级过滤', required: false, enum: ['low', 'medium', 'high', 'urgent'] })
  @IsOptional()
  @IsString()
  priority?: string;
}

// 合同报表查询参数
export class ContractsQueryDto {
  @ApiProperty({ description: '合同状态', required: false, enum: ['active', 'expired', 'terminated'], default: 'active' })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiProperty({ description: '到期提醒天数', required: false, example: 30 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  expiringDays?: number;
}

// 人员报表查询参数
export class OccupancyQueryDto {
  @ApiProperty({ description: '部门 ID', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  deptId?: number;

  @ApiProperty({ description: '用户类型', required: false, enum: ['faculty', 'student', 'staff', 'admin'] })
  @IsOptional()
  @IsString()
  userType?: string;
}

// 导出参数
export class ExportQueryDto {
  @ApiProperty({ description: '导出格式', required: false, enum: ['csv', 'excel'], default: 'csv' })
  @IsOptional()
  @IsString()
  format?: string;
}
```

**Step 2: 提交**

```bash
git add apps/api/src/modules/report/dto/report.dto.ts
git commit -m "feat(report): create DTOs for report query parameters"
```

---

## Task 3: 创建报表数据类型定义

**Files:**
- Create: `apps/api/src/modules/report/dto/report-response.dto.ts`

**Step 1: 创建响应 DTO 文件**

```typescript
import { ApiProperty } from '@nestjs/swagger';

// 通用统计项
export class StatItem {
  @ApiProperty({ description: '标签名称' })
  label: string;

  @ApiProperty({ description: '数值' })
  value: number;

  @ApiProperty({ description: '百分比', required: false })
  percentage?: number;
}

// 图表数据格式
export class ChartData {
  @ApiProperty({ description: '图表标签', type: [String] })
  labels: string[];

  @ApiProperty({ description: '图表数据', type: [Number] })
  data: number[];

  @ApiProperty({ description: '数据集名称', required: false })
  datasetLabel?: string;
}

// 房源利用率统计响应
export class HousingUtilizationResponse {
  @ApiProperty({ description: '统计概要' })
  summary: {
    totalRooms: number;
    occupiedRooms: number;
    availableRooms: number;
    utilizationRate: number;
  };

  @ApiProperty({ description: '按校区统计', type: [StatItem] })
  byCampus: StatItem[];

  @ApiProperty({ description: '按楼栋统计', type: [StatItem] })
  byBuilding: StatItem[];

  @ApiProperty({ description: '按类型统计', type: [StatItem] })
  byUsageType: StatItem[];

  @ApiProperty({ description: '图表数据' })
  chartData: {
    campusChart: ChartData;
    buildingChart: ChartData;
    usageTypeChart: ChartData;
  };

  @ApiProperty({ description: '详细数据', type: [Object] })
  details: any[];
}

// 收入统计响应
export class RevenueResponse {
  @ApiProperty({ description: '统计概要' })
  summary: {
    totalRevenue: number;
    monthlyRevenue: number;
    yearlyRevenue: number;
    contractCount: number;
  };

  @ApiProperty({ description: '按月收入统计', type: [StatItem] })
  byMonth: StatItem[];

  @ApiProperty({ description: '按房源统计', type: [StatItem] })
  byRoom: StatItem[];

  @ApiProperty({ description: '图表数据' })
  chartData: {
    monthlyTrend: ChartData;
    roomRevenue: ChartData;
  };

  @ApiProperty({ description: '详细数据', type: [Object] })
  details: any[];
}

// 工单统计响应
export class MaintenanceResponse {
  @ApiProperty({ description: '统计概要' })
  summary: {
    totalOrders: number;
    pendingOrders: number;
    processingOrders: number;
    completedOrders: number;
    avgCompletionDays: number;
  };

  @ApiProperty({ description: '按状态统计', type: [StatItem] })
  byStatus: StatItem[];

  @ApiProperty({ description: '按优先级统计', type: [StatItem] })
  byPriority: StatItem[];

  @ApiProperty({ description: '图表数据' })
  chartData: {
    statusChart: ChartData;
    priorityChart: ChartData;
    trendChart: ChartData;
  };

  @ApiProperty({ description: '详细数据', type: [Object] })
  details: any[];
}

// 合同统计响应
export class ContractsResponse {
  @ApiProperty({ description: '统计概要' })
  summary: {
    totalContracts: number;
    activeContracts: number;
    expiringContracts: number;
    expiredContracts: number;
  };

  @ApiProperty({ description: '按状态统计', type: [StatItem] })
  byStatus: StatItem[];

  @ApiProperty({ description: '到期合同列表', type: [Object] })
  expiringList: any[];

  @ApiProperty({ description: '图表数据' })
  chartData: {
    statusChart: ChartData;
  };

  @ApiProperty({ description: '详细数据', type: [Object] })
  details: any[];
}

// 人员住房统计响应
export class OccupancyResponse {
  @ApiProperty({ description: '统计概要' })
  summary: {
    totalOccupants: number;
    facultyCount: number;
    studentCount: number;
    staffCount: number;
  };

  @ApiProperty({ description: '按部门统计', type: [StatItem] })
  byDepartment: StatItem[];

  @ApiProperty({ description: '按用户类型统计', type: [StatItem] })
  byUserType: StatItem[];

  @ApiProperty({ description: '图表数据' })
  chartData: {
    departmentChart: ChartData;
    userTypeChart: ChartData;
  };

  @ApiProperty({ description: '详细数据', type: [Object] })
  details: any[];
}
```

**Step 2: 提交**

```bash
git add apps/api/src/modules/report/dto/report-response.dto.ts
git commit -m "feat(report): create response DTOs for report data"
```

---

## Task 4: 创建 Report Service

**Files:**
- Create: `apps/api/src/modules/report/report.service.ts`

**Step 1: 创建 Service 文件**

```typescript
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Room } from '../room/entities/room.entity';
import { Contract } from '../contract/entities/contract.entity';
import { User } from '../user/entities/user.entity';
import { Allocation } from '../allocation/entities/allocation.entity';
import { Campus } from '../campus/entities/campus.entity';
import { Building } from '../building/entities/building.entity';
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
  ) {}

  // 房源利用率报表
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

    // 按校区统计
    const campusStats = this.groupBy(rooms, 'campusId');
    const byCampus: StatItem[] = Object.entries(campusStats).map(([campusId, roomList]) => {
      const occupied = roomList.filter(r => r.status === 'occupied').length;
      return {
        label: roomList[0]?.campus?.campusName || `校区${campusId}`,
        value: occupied,
        percentage: totalRooms > 0 ? (occupied / totalRooms) * 100 : 0,
      };
    });

    // 按楼栋统计
    const buildingStats = this.groupBy(rooms, 'buildingId');
    const byBuilding: StatItem[] = Object.entries(buildingStats).map(([buildingId, roomList]) => {
      const occupied = roomList.filter(r => r.status === 'occupied').length;
      return {
        label: roomList[0]?.building?.buildingName || `楼栋${buildingId}`,
        value: occupied,
        percentage: totalRooms > 0 ? (occupied / totalRooms) * 100 : 0,
      };
    });

    // 按使用类型统计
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
        campus: r.campus?.campusName,
        building: r.building?.buildingName,
        usageType: this.getUsageTypeLabel(r.usageType),
        status: r.status,
        area: r.area,
      })),
    };
  }

  // 收入报表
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

    // 按月统计（基于开始日期）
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

    // 按房源统计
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

  // 工单报表（需要 RepairOrder 实体，这里先预留）
  async getMaintenance(query: MaintenanceQueryDto): Promise<MaintenanceResponse> {
    // TODO: 待维修模块完成后实现
    return {
      summary: {
        totalOrders: 0,
        pendingOrders: 0,
        processingOrders: 0,
        completedOrders: 0,
        avgCompletionDays: 0,
      },
      byStatus: [],
      byPriority: [],
      chartData: {
        statusChart: { labels: [], data: [], datasetLabel: '工单状态' },
        priorityChart: { labels: [], data: [], datasetLabel: '优先级' },
        trendChart: { labels: [], data: [], datasetLabel: '趋势' },
      },
      details: [],
    };
  }

  // 合同报表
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

  // 人员报表
  async getOccupancy(query: OccupancyQueryDto): Promise<OccupancyResponse> {
    const { deptId, userType } = query;

    const queryBuilder = this.userRepository.createQueryBuilder('user')
      .leftJoinAndSelect('user.allocations', 'allocations')
      .leftJoinAndSelect('allocations.room', 'room');

    if (deptId) {
      queryBuilder.andWhere('user.departmentId = :deptId', { deptId });
    }
    if (userType) {
      queryBuilder.andWhere('user.userType = :userType', { userType });
    }

    const users = await queryBuilder.getMany();
    const occupants = users.filter(u => u.allocations && u.allocations.length > 0);

    const facultyCount = occupants.filter(u => u.userType === 'faculty').length;
    const studentCount = occupants.filter(u => u.userType === 'student').length;
    const staffCount = occupants.filter(u => u.userType === 'staff').length;

    // 按部门统计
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

    // 按用户类型统计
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

  // 辅助方法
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
}
```

**Step 2: 提交**

```bash
git add apps/api/src/modules/report/report.service.ts
git commit -m "feat(report): implement ReportService with 5 report types"
```

---

## Task 5: 创建 Report Controller

**Files:**
- Create: `apps/api/src/modules/report/report.controller.ts`

**Step 1: 创建 Controller 文件**

```typescript
import { Controller, Get, Query, Res, Header } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { Response } from 'express';
import { Parser } from 'json2csv';
import { ReportService } from './report.service';
import {
  HousingUtilizationQueryDto,
  RevenueQueryDto,
  MaintenanceQueryDto,
  ContractsQueryDto,
  OccupancyQueryDto,
  ExportQueryDto,
} from './dto/report.dto';

@ApiTags('reports')
@ApiBearerAuth()
@Controller('reports')
export class ReportController {
  constructor(private reportService: ReportService) {}

  @Get('housing-utilization')
  @ApiOperation({ summary: '房源利用率报表' })
  @ApiQuery({ name: 'campusId', required: false, type: Number })
  @ApiQuery({ name: 'buildingId', required: false, type: Number })
  @ApiQuery({ name: 'usageType', required: false, type: String })
  async getHousingUtilization(@Query() query: HousingUtilizationQueryDto) {
    return this.reportService.getHousingUtilization(query);
  }

  @Get('housing-utilization/export')
  @ApiOperation({ summary: '导出房源利用率报表' })
  @ApiQuery({ name: 'campusId', required: false, type: Number })
  @ApiQuery({ name: 'buildingId', required: false, type: Number })
  @ApiQuery({ name: 'usageType', required: false, type: String })
  @ApiQuery({ name: 'format', required: false, enum: ['csv', 'excel'] })
  @Header('Content-Type', 'text/csv')
  async exportHousingUtilization(
    @Query() query: HousingUtilizationQueryDto,
    @Query('format') format: string = 'csv',
    @Res() res: Response,
  ) {
    const data = await this.reportService.getHousingUtilization(query);
    const filename = `房源利用率报表_${new Date().toISOString().slice(0, 10)}.${format}`;
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    
    const parser = new Parser();
    const csv = parser.parse(data.details);
    return res.send(csv);
  }

  @Get('revenue')
  @ApiOperation({ summary: '收入报表' })
  @ApiQuery({ name: 'startDate', required: false, example: '2024-01-01' })
  @ApiQuery({ name: 'endDate', required: false, example: '2024-12-31' })
  @ApiQuery({ name: 'commercialId', required: false, type: Number })
  async getRevenue(@Query() query: RevenueQueryDto) {
    return this.reportService.getRevenue(query);
  }

  @Get('revenue/export')
  @ApiOperation({ summary: '导出收入报表' })
  @ApiQuery({ name: 'startDate', required: false, example: '2024-01-01' })
  @ApiQuery({ name: 'endDate', required: false, example: '2024-12-31' })
  @ApiQuery({ name: 'commercialId', required: false, type: Number })
  @ApiQuery({ name: 'format', required: false, enum: ['csv', 'excel'] })
  @Header('Content-Type', 'text/csv')
  async exportRevenue(
    @Query() query: RevenueQueryDto,
    @Query('format') format: string = 'csv',
    @Res() res: Response,
  ) {
    const data = await this.reportService.getRevenue(query);
    const filename = `收入报表_${new Date().toISOString().slice(0, 10)}.${format}`;
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    
    const parser = new Parser();
    const csv = parser.parse(data.details);
    return res.send(csv);
  }

  @Get('maintenance')
  @ApiOperation({ summary: '工单报表' })
  @ApiQuery({ name: 'startDate', required: false, example: '2024-01-01' })
  @ApiQuery({ name: 'endDate', required: false, example: '2024-12-31' })
  @ApiQuery({ name: 'status', required: false, enum: ['pending', 'processing', 'completed', 'closed'] })
  @ApiQuery({ name: 'priority', required: false, enum: ['low', 'medium', 'high', 'urgent'] })
  async getMaintenance(@Query() query: MaintenanceQueryDto) {
    return this.reportService.getMaintenance(query);
  }

  @Get('maintenance/export')
  @ApiOperation({ summary: '导出工单报表' })
  @ApiQuery({ name: 'startDate', required: false, example: '2024-01-01' })
  @ApiQuery({ name: 'endDate', required: false, example: '2024-12-31' })
  @ApiQuery({ name: 'status', required: false, enum: ['pending', 'processing', 'completed', 'closed'] })
  @ApiQuery({ name: 'priority', required: false, enum: ['low', 'medium', 'high', 'urgent'] })
  @ApiQuery({ name: 'format', required: false, enum: ['csv', 'excel'] })
  @Header('Content-Type', 'text/csv')
  async exportMaintenance(
    @Query() query: MaintenanceQueryDto,
    @Query('format') format: string = 'csv',
    @Res() res: Response,
  ) {
    const data = await this.reportService.getMaintenance(query);
    const filename = `工单报表_${new Date().toISOString().slice(0, 10)}.${format}`;
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    
    const parser = new Parser();
    const csv = parser.parse(data.details);
    return res.send(csv);
  }

  @Get('contracts')
  @ApiOperation({ summary: '合同报表' })
  @ApiQuery({ name: 'status', required: false, enum: ['active', 'expired', 'terminated'] })
  @ApiQuery({ name: 'expiringDays', required: false, type: Number, example: 30 })
  async getContracts(@Query() query: ContractsQueryDto) {
    return this.reportService.getContracts(query);
  }

  @Get('contracts/export')
  @ApiOperation({ summary: '导出合同报表' })
  @ApiQuery({ name: 'status', required: false, enum: ['active', 'expired', 'terminated'] })
  @ApiQuery({ name: 'expiringDays', required: false, type: Number, example: 30 })
  @ApiQuery({ name: 'format', required: false, enum: ['csv', 'excel'] })
  @Header('Content-Type', 'text/csv')
  async exportContracts(
    @Query() query: ContractsQueryDto,
    @Query('format') format: string = 'csv',
    @Res() res: Response,
  ) {
    const data = await this.reportService.getContracts(query);
    const filename = `合同报表_${new Date().toISOString().slice(0, 10)}.${format}`;
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    
    const parser = new Parser();
    const csv = parser.parse(data.details);
    return res.send(csv);
  }

  @Get('occupancy')
  @ApiOperation({ summary: '人员报表' })
  @ApiQuery({ name: 'deptId', required: false, type: Number })
  @ApiQuery({ name: 'userType', required: false, enum: ['faculty', 'student', 'staff', 'admin'] })
  async getOccupancy(@Query() query: OccupancyQueryDto) {
    return this.reportService.getOccupancy(query);
  }

  @Get('occupancy/export')
  @ApiOperation({ summary: '导出人员报表' })
  @ApiQuery({ name: 'deptId', required: false, type: Number })
  @ApiQuery({ name: 'userType', required: false, enum: ['faculty', 'student', 'staff', 'admin'] })
  @ApiQuery({ name: 'format', required: false, enum: ['csv', 'excel'] })
  @Header('Content-Type', 'text/csv')
  async exportOccupancy(
    @Query() query: OccupancyQueryDto,
    @Query('format') format: string = 'csv',
    @Res() res: Response,
  ) {
    const data = await this.reportService.getOccupancy(query);
    const filename = `人员报表_${new Date().toISOString().slice(0, 10)}.${format}`;
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    
    const parser = new Parser();
    const csv = parser.parse(data.details);
    return res.send(csv);
  }
}
```

**Step 2: 提交**

```bash
git add apps/api/src/modules/report/report.controller.ts
git commit -m "feat(report): create ReportController with Swagger docs and export endpoints"
```

---

## Task 6: 创建 Report Module

**Files:**
- Create: `apps/api/src/modules/report/report.module.ts`
- Modify: `apps/api/src/app.module.ts`

**Step 1: 创建模块文件**

```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReportService } from './report.service';
import { ReportController } from './report.controller';
import { Room } from '../room/entities/room.entity';
import { Contract } from '../contract/entities/contract.entity';
import { User } from '../user/entities/user.entity';
import { Allocation } from '../allocation/entities/allocation.entity';
import { Campus } from '../campus/entities/campus.entity';
import { Building } from '../building/entities/building.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Room, Contract, User, Allocation, Campus, Building]),
  ],
  controllers: [ReportController],
  providers: [ReportService],
  exports: [ReportService],
})
export class ReportModule {}
```

**Step 2: 在 app.module.ts 中导入模块**

在 import 语句中添加:
```typescript
import { ReportModule } from './modules/report/report.module';
```

在 imports 数组中添加:
```typescript
ReportModule,
```

**Step 3: 提交**

```bash
git add apps/api/src/modules/report/report.module.ts apps/api/src/app.module.ts
git commit -m "feat(report): create ReportModule and register in AppModule"
```

---

## Task 7: 验证和测试

**Step 1: TypeScript 编译检查**

Run: `cd apps/api && npx tsc --noEmit`

Expected: 无错误

**Step 2: 启动开发服务器**

Run: `cd apps/api && pnpm start:dev`

Expected: 服务正常启动，无报错

**Step 3: 访问 Swagger 文档**

Open: `http://localhost:3000/api/docs` (或根据实际配置)

Verify: 可以看到 reports 相关的 API 文档，包含 5 个报表接口和导出接口

**Step 4: 测试报表接口**

使用 Swagger UI 或 curl 测试各接口:

```bash
# 房源利用率
curl http://localhost:3000/reports/housing-utilization

# 收入报表
curl "http://localhost:3000/reports/revenue?startDate=2024-01-01&endDate=2024-12-31"

# 合同报表
curl "http://localhost:3000/reports/contracts?status=active&expiringDays=30"

# 人员报表
curl "http://localhost:3000/reports/occupancy?userType=faculty"
```

**Step 5: 提交**

```bash
git commit --allow-empty -m "docs(report): verify module works with Swagger and API tests"
```

---

## 完成检查清单

- [ ] json2csv 依赖已安装
- [ ] DTO 文件创建完成（查询参数和响应类型）
- [ ] ReportService 实现 5 类报表统计逻辑
- [ ] ReportController 提供 REST API 和导出功能
- [ ] ReportModule 注册到 AppModule
- [ ] Swagger 文档可访问
- [ ] TypeScript 编译无错误
- [ ] API 接口测试通过
- [ ] Excel 导出功能正常
