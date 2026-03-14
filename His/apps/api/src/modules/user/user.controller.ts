import { Controller, Get, Post, Body, Param, Put, Delete, Query, UseGuards, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UserService } from './user.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('users')
@Controller('users')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class UserController {
  constructor(private userService: UserService) {}

  @Get()
  @ApiOperation({ summary: '获取用户列表' })
  async findAll(
    @Query('page', ParseIntPipe) page: number = 1,
    @Query('limit', ParseIntPipe) limit: number = 10,
    @Query('userType') userType?: string,
    @Query('keyword') keyword?: string,
  ) {
    return this.userService.findAll(page, limit, { userType, keyword });
  }

  @Get(':id')
  @ApiOperation({ summary: '获取用户详情' })
  async findOne(@Param('id') id: number) {
    return this.userService.findOne(+id);
  }

  @Post()
  @ApiOperation({ summary: '创建用户' })
  async create(@Body() userData: any) {
    return this.userService.create(userData);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新用户' })
  async update(@Param('id') id: number, @Body() userData: any) {
    return this.userService.update(+id, userData);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除用户' })
  async remove(@Param('id') id: number) {
    return this.userService.remove(+id);
  }
}
