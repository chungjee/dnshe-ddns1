import { Controller, Get, Query, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('admin-audit')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('admin/audit')
export class AdminAuditController {
  @Get('data-changes')
  @ApiOperation({ summary: '获取数据变更日志' })
  async getDataChanges(@Query() query: any) {
    return {
      data: [],
      total: 0,
      page: 1,
      limit: 10,
    };
  }

  @Get('exports')
  @ApiOperation({ summary: '获取导出审计记录' })
  async getExports(@Query() query: any) {
    return {
      data: [],
      total: 0,
    };
  }

  @Get('data-changes/:id')
  @ApiOperation({ summary: '获取数据变更详情（包含变更前后对比）' })
  async getDataChangeDetail(@Param('id') id: number) {
    return {
      id,
      tableName: 'users',
      recordId: 1,
      action: 'UPDATE',
      oldValue: {},
      newValue: {},
      changedBy: 1,
      changedAt: new Date(),
    };
  }
}
