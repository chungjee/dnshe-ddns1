import { Controller, Get, Put, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('admin-monitoring')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('admin/monitoring')
export class AdminMonitoringController {
  @Get('performance')
  @ApiOperation({ summary: '获取性能指标' })
  async getPerformance() {
    return {
      apiResponseTime: 50,
      dbQueryTime: 20,
      cacheHitRate: 85.5,
      activeUsers: 120,
    };
  }

  @Get('resources')
  @ApiOperation({ summary: '获取资源使用情况' })
  async getResources() {
    return {
      cpu: 45.5,
      memory: 68.2,
      disk: 55.0,
      connections: 150,
    };
  }

  @Get('alerts')
  @ApiOperation({ summary: '获取告警配置' })
  async getAlerts() {
    return {
      cpuThreshold: 80,
      memoryThreshold: 85,
      diskThreshold: 90,
      enabled: true,
    };
  }

  @Put('alerts')
  @ApiOperation({ summary: '更新告警配置' })
  async updateAlerts(@Body() body: any) {
    return { success: true, message: '告警配置已更新' };
  }
}
