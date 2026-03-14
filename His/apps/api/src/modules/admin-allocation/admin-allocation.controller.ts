import { Controller, Get, Post, Body, Param, Put, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('admin-allocations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('admin/allocations')
export class AdminAllocationController {
  @Get()
  @ApiOperation({ summary: '获取分配列表（管理员）' })
  async findAll(@Query() query: any) {
    // TODO: 实现查询逻辑
    return {
      data: [],
      total: 0,
      page: 1,
      limit: 10,
    };
  }

  @Get('expiring')
  @ApiOperation({ summary: '获取即将到期分配' })
  async findExpiring(@Query('days') days: number = 30) {
    // TODO: 查询即将到期的分配
    return {
      data: [],
      total: 0,
    };
  }

  @Get(':id')
  @ApiOperation({ summary: '获取分配详情' })
  async findOne(@Param('id') id: number) {
    return { id, roomId: 1, occupantId: 1, status: 'active' };
  }

  @Post(':id/review')
  @ApiOperation({ summary: '审核分配' })
  async review(
    @Param('id') id: number,
    @Body() body: { approved: boolean; reason?: string },
  ) {
    return { success: true, message: '审核成功' };
  }

  @Post(':id/reclaim')
  @ApiOperation({ summary: '强制收回房源' })
  async reclaim(
    @Param('id') id: number,
    @Body() body: { reason: string },
  ) {
    return { success: true, message: '房源已收回' };
  }

  @Put(':id/extend')
  @ApiOperation({ summary: '延长分配期限' })
  async extend(
    @Param('id') id: number,
    @Body() body: { endDate: string },
  ) {
    return { success: true, message: '分配期限已延长' };
  }
}
