import { Controller, Get, Post, Body, Param, Put, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('admin-work-orders')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('admin/work-orders')
export class AdminWorkOrderController {
  @Get()
  @ApiOperation({ summary: '获取工单列表（管理员）' })
  async findAll(@Query() query: any) {
    return {
      data: [],
      total: 0,
      page: 1,
      limit: 10,
    };
  }

  @Get('overdue')
  @ApiOperation({ summary: '获取逾期工单' })
  async findOverdue() {
    return {
      data: [],
      total: 0,
    };
  }

  @Get(':id')
  @ApiOperation({ summary: '获取工单详情' })
  async findOne(@Param('id') id: number) {
    return { id, status: 'pending' };
  }

  @Post(':id/dispatch')
  @ApiOperation({ summary: '调度工单（分配维修人员）' })
  async dispatch(
    @Param('id') id: number,
    @Body() body: { assignedTo: number; priority?: string },
  ) {
    return { success: true, message: '工单已分配' };
  }

  @Post(':id/transfer')
  @ApiOperation({ summary: '工单转派' })
  async transfer(
    @Param('id') id: number,
    @Body() body: { assignedTo: number; reason: string },
  ) {
    return { success: true, message: '工单已转派' };
  }

  @Post(':id/review')
  @ApiOperation({ summary: '审核工单（完成确认）' })
  async review(
    @Param('id') id: number,
    @Body() body: { approved: boolean; rating?: number; comment?: string },
  ) {
    return { success: true, message: '工单已审核' };
  }

  @Post(':id/prioritize')
  @ApiOperation({ summary: '设置为紧急工单' })
  async prioritize(@Param('id') id: number) {
    return { success: true, message: '已设为紧急工单' };
  }
}
