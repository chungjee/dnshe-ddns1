import { Controller, Get, Post, Body, Param, Put, Delete, Query, UseGuards, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RoomService } from './room.service';
import { CreateRoomDto, UpdateRoomDto, QueryRoomDto } from './dto/room.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('rooms')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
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
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.roomService.findOne(+id);
  }

  @Get('building/:buildingId')
  @ApiOperation({ summary: '根据楼栋获取房间列表' })
  async findByBuilding(@Param('buildingId', ParseIntPipe) buildingId: number) {
    return this.roomService.findByBuilding(buildingId);
  }

  @Get('floor/:floorId')
  @ApiOperation({ summary: '根据楼层获取房间列表' })
  async findByFloor(@Param('floorId', ParseIntPipe) floorId: number) {
    return this.roomService.findByFloor(floorId);
  }

  @Get('campus/:campusId')
  @ApiOperation({ summary: '根据校区获取房间列表' })
  async findByCampus(@Param('campusId', ParseIntPipe) campusId: number) {
    return this.roomService.findByCampus(campusId);
  }

  @Get(':id/profile')
  @ApiOperation({ summary: '获取房间全景档案' })
  async getRoomProfile(@Param('id') id: number) {
    return this.roomService.findRoomProfile(+id);
  }

  @Post()
  @ApiOperation({ summary: '创建房间' })
  async create(@Body() createRoomDto: CreateRoomDto) {
    return this.roomService.create(createRoomDto);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新房间' })
  async update(@Param('id', ParseIntPipe) id: number, @Body() updateRoomDto: UpdateRoomDto) {
    return this.roomService.update(+id, updateRoomDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除房间' })
  async remove(@Param('id', ParseIntPipe) id: number) {
    return this.roomService.remove(+id);
  }
}
