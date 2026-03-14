import { Controller, Get, Post, Body, Param, Put, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('admin-contracts')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('admin/contracts')
export class AdminContractController {
  @Get()
  @ApiOperation({ summary: '获取合同列表（管理员）' })
  async findAll(@Query() query: any) {
    return {
      data: [],
      total: 0,
      page: 1,
      limit: 10,
    };
  }

  @Get('expiring')
  @ApiOperation({ summary: '获取即将到期合同' })
  async findExpiring(@Query('days') days: number = 60) {
    // 查询 60/30/7 天内到期的合同
    return {
      data: [],
      total: 0,
      stats: {
        '60days': 0,
        '30days': 0,
        '7days': 0,
      },
    };
  }

  @Get(':id')
  @ApiOperation({ summary: '获取合同详情' })
  async findOne(@Param('id') id: number) {
    return { id, status: 'active' };
  }

  @Post(':id/review')
  @ApiOperation({ summary: '审核合同' })
  async review(
    @Param('id') id: number,
    @Body() body: { approved: boolean; reason?: string },
  ) {
    return { success: true, message: '审核成功' };
  }

  @Post(':id/renew')
  @ApiOperation({ summary: '合同续签' })
  async renew(
    @Param('id') id: number,
    @Body() body: { endDate: string; rentAmount?: number },
  ) {
    return { success: true, message: '合同已续签' };
  }

  @Post(':id/terminate')
  @ApiOperation({ summary: '合同终止' })
  async terminate(
    @Param('id') id: number,
    @Body() body: { reason: string },
  ) {
    return { success: true, message: '合同已终止' };
  }
}
