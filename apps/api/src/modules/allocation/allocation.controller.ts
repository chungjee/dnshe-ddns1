import { Controller, Get, Post, Body, Param, Put, Delete, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AllocationService } from './allocation.service';
import { CreateAllocationDto, UpdateAllocationDto, QueryAllocationDto } from './dto/allocation.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('allocations')
@Controller('allocations')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class AllocationController {
  constructor(private allocationService: AllocationService) {}

  @Get()
  @ApiOperation({ summary: '获取分配列表' })
  async findAll(@Query() query: QueryAllocationDto) {
    return this.allocationService.findAll(query.page, query.limit, {
      roomId: query.roomId,
      occupantId: query.occupantId,
      occupantType: query.occupantType,
      allocationType: query.allocationType,
      status: query.status,
      keyword: query.keyword,
    });
  }

  @Get('room/:roomId')
  @ApiOperation({ summary: '获取房间的分配记录' })
  async findByRoom(@Param('roomId') roomId: number, @Query('status') status?: string) {
    return this.allocationService.findByRoom(+roomId, status);
  }

  @Get('occupant/:occupantId')
  @ApiOperation({ summary: '获取入住人的分配记录' })
  async findByOccupant(@Param('occupantId') occupantId: number, @Query('status') status?: string) {
    return this.allocationService.findByOccupant(+occupantId, status);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取分配详情' })
  async findOne(@Param('id') id: number) {
    return this.allocationService.findOne(+id);
  }

  @Post()
  @ApiOperation({ summary: '创建分配记录' })
  async create(@Body() createAllocationDto: CreateAllocationDto) {
    return this.allocationService.create(createAllocationDto);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新分配记录' })
  async update(@Param('id') id: number, @Body() updateAllocationDto: UpdateAllocationDto) {
    return this.allocationService.update(+id, updateAllocationDto);
  }

  @Post(':id/status')
  @ApiOperation({ summary: '更新分配状态' })
  async updateStatus(
    @Param('id') id: number,
    @Body('status') status: 'active' | 'expired' | 'terminated',
  ) {
    return this.allocationService.updateStatus(+id, status);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除分配记录' })
  async remove(@Param('id') id: number) {
    return this.allocationService.remove(+id);
  }
}
