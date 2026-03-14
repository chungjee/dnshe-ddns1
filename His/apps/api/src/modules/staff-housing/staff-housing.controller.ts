import { Controller, Get, Post, Body, Param, Put, Delete, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { StaffHousingService } from './staff-housing.service';
import { CreateStaffHousingDto, UpdateStaffHousingDto, QueryStaffHousingDto } from './dto/staff-housing.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('staff-housing')
@Controller('staff-housing')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class StaffHousingController {
  constructor(private staffHousingService: StaffHousingService) {}

  @Get()
  @ApiOperation({ summary: '获取教职工住房列表' })
  async findAll(@Query() query: QueryStaffHousingDto) {
    return this.staffHousingService.findAll(query.page, query.limit, {
      roomId: query.roomId,
      employeeId: query.employeeId,
      status: query.status,
      keyword: query.keyword,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: '获取教职工住房详情' })
  async findOne(@Param('id') id: number) {
    return this.staffHousingService.findOne(+id);
  }

  @Post()
  @ApiOperation({ summary: '创建教职工住房分配' })
  async create(@Body() createStaffHousingDto: CreateStaffHousingDto) {
    return this.staffHousingService.create(createStaffHousingDto);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新教职工住房分配' })
  async update(@Param('id') id: number, @Body() updateStaffHousingDto: UpdateStaffHousingDto) {
    return this.staffHousingService.update(+id, updateStaffHousingDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除教职工住房分配' })
  async remove(@Param('id') id: number) {
    return this.staffHousingService.remove(+id);
  }
}
