import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('admin-tasks')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('admin/tasks')
export class AdminTasksController {
  @Get()
  @ApiOperation({ summary: '获取定时任务列表' })
  async findAll() {
    return {
      data: [],
      total: 0,
    };
  }

  @Get(':id')
  @ApiOperation({ summary: '获取任务详情' })
  async findOne(@Param('id') id: number) {
    return { id, name: '数据备份' };
  }

  @Post()
  @ApiOperation({ summary: '创建定时任务' })
  async create(@Body() body: any) {
    return { success: true, message: '任务已创建' };
  }

  @Put(':id')
  @ApiOperation({ summary: '更新任务配置' })
  async update(@Param('id') id: number, @Body() body: any) {
    return { success: true, message: '任务已更新' };
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除任务' })
  async remove(@Param('id') id: number) {
    return { success: true, message: '任务已删除' };
  }

  @Post(':id/toggle')
  @ApiOperation({ summary: '启用/停用任务' })
  async toggle(@Param('id') id: number, @Body() body: { active: boolean }) {
    return { success: true, message: body.active ? '任务已启用' : '任务已停用' };
  }

  @Post(':id/run')
  @ApiOperation({ summary: '手动执行任务' })
  async run(@Param('id') id: number) {
    return { success: true, message: '任务已执行' };
  }
}
