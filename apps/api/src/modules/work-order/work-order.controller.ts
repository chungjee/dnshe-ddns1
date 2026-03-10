import { Controller, Get, Post, Body, Param, Put, Delete, Query, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { WorkOrderService } from './work-order.service';

@ApiTags('work-orders')
@ApiBearerAuth()
@Controller('work-orders')
export class WorkOrderController {
  constructor(private workOrderService: WorkOrderService) {}

  @Get()
  @ApiOperation({ summary: '获取工单列表' })
  async findAll(@Query() query: any) {
    return this.workOrderService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取工单详情' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.workOrderService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: '创建工单' })
  async create(@Body() dto: any) {
    return this.workOrderService.create(dto);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新工单' })
  async update(@Param('id', ParseIntPipe) id: number, @Body() dto: any) {
    return this.workOrderService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除工单' })
  async remove(@Param('id', ParseIntPipe) id: number) {
    return this.workOrderService.remove(id);
  }
}
