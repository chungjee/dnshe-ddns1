import { Controller, Get, Post, Body, Param, Put, Delete, Query, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { BuildingService } from './building.service';
import { CreateBuildingDto, UpdateBuildingDto, QueryBuildingDto } from './dto/building.dto';

@ApiTags('buildings')
@Controller('buildings')
export class BuildingController {
  constructor(private buildingService: BuildingService) {}

  @Get()
  @ApiOperation({ summary: '获取楼栋列表' })
  async findAll(@Query() query: QueryBuildingDto) {
    return this.buildingService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取楼栋详情' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.buildingService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: '创建楼栋' })
  async create(@Body() dto: CreateBuildingDto) {
    return this.buildingService.create(dto);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新楼栋' })
  async update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateBuildingDto) {
    return this.buildingService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除楼栋' })
  async remove(@Param('id', ParseIntPipe) id: number) {
    return this.buildingService.remove(id);
  }

  @Get('campus/:campusId')
  @ApiOperation({ summary: '根据校区获取楼栋列表' })
  async findByCampus(@Param('campusId', ParseIntPipe) campusId: number) {
    return this.buildingService.findByCampus(campusId);
  }
}
