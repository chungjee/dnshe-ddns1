import { Controller, Get, Put, Post, Delete, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('admin-settings')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('admin/settings')
export class AdminSettingsController {
  @Get('basic')
  @ApiOperation({ summary: '获取基础配置' })
  async getBasic() {
    return {
      systemName: '房屋管理系统',
      systemLogo: '/logo.png',
      sessionTimeout: 7200,
      timezone: 'Asia/Shanghai',
    };
  }

  @Put('basic')
  @ApiOperation({ summary: '更新基础配置' })
  async updateBasic(@Body() body: any) {
    return { success: true, message: '基础配置已更新' };
  }

  @Get('business')
  @ApiOperation({ summary: '获取业务配置' })
  async getBusiness() {
    return {
      allocationMaxDuration: 24,
      contractExpireRemindDays: [60, 30, 7],
      rentStandard: {},
    };
  }

  @Put('business')
  @ApiOperation({ summary: '更新业务配置' })
  async updateBusiness(@Body() body: any) {
    return { success: true, message: '业务配置已更新' };
  }

  @Get('notification')
  @ApiOperation({ summary: '获取通知配置' })
  async getNotification() {
    return {
      mailEnabled: false,
      mailHost: '',
      mailPort: 587,
      smsEnabled: false,
    };
  }

  @Put('notification')
  @ApiOperation({ summary: '更新通知配置' })
  async updateNotification(@Body() body: any) {
    return { success: true, message: '通知配置已更新' };
  }

  @Get('dictionary')
  @ApiOperation({ summary: '获取字典列表' })
  async getDictionary() {
    return {
      data: [],
    };
  }

  @Post('dictionary')
  @ApiOperation({ summary: '创建字典项' })
  async createDictionary(@Body() body: any) {
    return { success: true, message: '字典项已创建' };
  }

  @Put('dictionary/:id')
  @ApiOperation({ summary: '更新字典项' })
  async updateDictionary(@Param('id') id: number, @Body() body: any) {
    return { success: true, message: '字典项已更新' };
  }

  @Delete('dictionary/:id')
  @ApiOperation({ summary: '删除字典项' })
  async deleteDictionary(@Param('id') id: number) {
    return { success: true, message: '字典项已删除' };
  }
}
