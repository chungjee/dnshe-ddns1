import { ApiProperty } from '@nestjs/swagger';

export class StatItem {
  @ApiProperty({ description: '标签名称' })
  label: string;

  @ApiProperty({ description: '数值' })
  value: number;

  @ApiProperty({ description: '百分比', required: false })
  percentage?: number;
}

export class ChartData {
  @ApiProperty({ description: '图表标签', type: [String] })
  labels: string[];

  @ApiProperty({ description: '图表数据', type: [Number] })
  data: number[];

  @ApiProperty({ description: '数据集名称', required: false })
  datasetLabel?: string;
}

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
