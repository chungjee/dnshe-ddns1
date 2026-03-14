import { Controller, Get, Post, Body, Param, Put, Delete, Query, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { FloorService } from './floor.service';
import { CreateFloorDto, UpdateFloorDto, QueryFloorDto } from './dto/floor.dto';

@ApiTags('floors')
@Controller('floors')
export class FloorController {
  constructor(private floorService: FloorService) {}

  @Get()
  @ApiOperation({ summary: '获取楼层列表' })
  async findAll(@Query() query: QueryFloorDto) {
    return this.floorService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取楼层详情' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.floorService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: '创建楼层' })
  async create(@Body() dto: CreateFloorDto) {
    return this.floorService.create(dto);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新楼层' })
  async update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateFloorDto) {
    return this.floorService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除楼层' })
  async remove(@Param('id', ParseIntPipe) id: number) {
    return this.floorService.remove(id);
  }

  @Get('building/:buildingId')
  @ApiOperation({ summary: '根据楼栋获取楼层列表' })
  async findByBuilding(@Param('buildingId', ParseIntPipe) buildingId: number) {
    return this.floorService.findByBuilding(buildingId);
  }
}
