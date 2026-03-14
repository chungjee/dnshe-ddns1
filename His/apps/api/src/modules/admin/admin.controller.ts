import { Controller, Get, Post, Body, Param, Put, Delete, Query, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { CreateAdminUserDto, UpdateAdminUserDto, QueryAdminUserDto } from './dto/admin-user.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('admin')
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Get('users')
  @ApiOperation({ summary: '获取管理员列表' })
  async findAll(@Query() query: QueryAdminUserDto) {
    return this.adminService.findAll(query);
  }

  @Get('users/:id')
  @ApiOperation({ summary: '获取管理员详情' })
  async findOne(@Param('id') id: number) {
    return this.adminService.findOne(+id);
  }

  @Post('users')
  @ApiOperation({ summary: '创建管理员' })
  async create(@Body() createAdminUserDto: CreateAdminUserDto) {
    return this.adminService.create(createAdminUserDto);
  }

  @Put('users/:id')
  @ApiOperation({ summary: '更新管理员' })
  async update(@Param('id') id: number, @Body() updateAdminUserDto: UpdateAdminUserDto) {
    return this.adminService.update(+id, updateAdminUserDto);
  }

  @Delete('users/:id')
  @ApiOperation({ summary: '删除管理员' })
  async remove(@Param('id') id: number) {
    return this.adminService.remove(+id);
  }

  @Get('menu')
  @ApiOperation({ summary: '获取管理员菜单' })
  async getMenu(@Req() req) {
    const userId = req.user.id;
    return this.adminService.getAdminMenu(userId);
  }
}
