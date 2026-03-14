import { Controller, Get, Post, Body, Param, Put, Delete, Query, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RoomService } from './room.service';
import { CreateRoomDto, UpdateRoomDto, QueryRoomDto } from './dto/room.dto';

@ApiTags('rooms')
@Controller('rooms')
export class RoomController {
  constructor(private roomService: RoomService) {}

  @Get()
  @ApiOperation({ summary: '获取房间列表' })
  async findAll(@Query() query: QueryRoomDto) {
    return this.roomService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取房间详情' })
  async findOne(@Param('id', ParseIntPipe) id: number, @Query('withDeleted') withDeleted: boolean = false) {
    return this.roomService.findOne(id, withDeleted);
  }

  @Post()
  @ApiOperation({ summary: '创建房间' })
  async create(@Body() dto: CreateRoomDto) {
    return this.roomService.create(dto);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新房间' })
  async update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateRoomDto) {
    return this.roomService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除房间（软删除）' })
  async remove(@Param('id', ParseIntPipe) id: number) {
    return this.roomService.remove(id);
  }

  @Post(':id/restore')
  @ApiOperation({ summary: '恢复已删除的房间' })
  async restore(@Param('id', ParseIntPipe) id: number) {
    return this.roomService.restore(id);
  }

  @Get('floor/:floorId')
  @ApiOperation({ summary: '根据楼层获取房间列表' })
  async findByFloor(@Param('floorId', ParseIntPipe) floorId: number) {
    return this.roomService.findByFloor(floorId);
  }

  @Get('building/:buildingId')
  @ApiOperation({ summary: '根据楼栋获取房间列表' })
  async findByBuilding(@Param('buildingId', ParseIntPipe) buildingId: number) {
    return this.roomService.findByBuilding(buildingId);
  }

  @Get('campus/:campusId')
  @ApiOperation({ summary: '根据校区获取房间列表' })
  async findByCampus(@Param('campusId', ParseIntPipe) campusId: number) {
    return this.roomService.findByCampus(campusId);
  }
}
