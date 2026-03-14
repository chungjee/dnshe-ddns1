import { Controller, Get, Post, Body, Param, Put, Delete, Query, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RepairService } from './repair.service';

@ApiTags('repairs')
@ApiBearerAuth()
@Controller('repairs')
export class RepairController {
  constructor(private repairService: RepairService) {}

  @Get()
  @ApiOperation({ summary: '获取报修列表' })
  async findAll(@Query() query: any) {
    return this.repairService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取报修详情' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.repairService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: '创建报修' })
  async create(@Body() dto: any) {
    return this.repairService.create(dto);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新报修' })
  async update(@Param('id', ParseIntPipe) id: number, @Body() dto: any) {
    return this.repairService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除报修' })
  async remove(@Param('id', ParseIntPipe) id: number) {
    return this.repairService.remove(id);
  }

  @Post(':id/assign')
  @ApiOperation({ summary: '分配报修' })
  async assign(@Param('id', ParseIntPipe) id: number, @Body('assignedTo') assignedTo: number) {
    return this.repairService.assign(id, assignedTo);
  }

  @Post(':id/complete')
  @ApiOperation({ summary: '完成报修' })
  async complete(@Param('id', ParseIntPipe) id: number, @Body('resolution') resolution: string) {
    return this.repairService.complete(id, resolution);
  }
}
