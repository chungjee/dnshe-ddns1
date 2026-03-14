import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('admin-dashboard')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('admin/dashboard')
export class AdminDashboardController {
  @Get('overview')
  @ApiOperation({ summary: '获取仪表盘概览数据' })
  async getOverview() {
    // TODO: 从数据库查询实际统计数据
    return {
      totalUsers: 1234,
      totalRooms: 5678,
      occupancyRate: 85.6,
      pendingRepairs: 12,
      expiringContracts: 5,
      pendingAllocations: 8,
      revenue: {
        monthly: 125000,
        yearly: 1500000,
      },
      recentActivities: [],
    };
  }

  @Get('charts')
  @ApiOperation({ summary: '获取图表数据' })
  async getCharts() {
    return {
      occupancyTrend: [],
      revenueTrend: [],
      workOrderStats: {},
    };
  }
}
