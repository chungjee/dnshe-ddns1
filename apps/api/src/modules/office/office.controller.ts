import { Controller, Get, Post, Body, Param, Put, Delete, Query, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { OfficeService } from './office.service';
import { CreateOfficeDto, UpdateOfficeDto, QueryOfficeDto } from './dto/office.dto';

@ApiTags('offices')
@Controller('offices')
export class OfficeController {
  constructor(private officeService: OfficeService) {}

  @Get()
  @ApiOperation({ summary: '获取办公用房列表' })
  async findAll(@Query() query: QueryOfficeDto) {
    return this.officeService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取办公用房详情' })
  async findOne(@Param('id', ParseIntPipe) id: number, @Query('withDeleted') withDeleted: boolean = false) {
    return this.officeService.findOne(id, withDeleted);
  }

  @Post()
  @ApiOperation({ summary: '创建办公用房' })
  async create(@Body() dto: CreateOfficeDto) {
    return this.officeService.create(dto);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新办公用房' })
  async update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateOfficeDto) {
    return this.officeService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除办公用房（软删除）' })
  async remove(@Param('id', ParseIntPipe) id: number) {
    return this.officeService.remove(id);
  }

  @Post(':id/restore')
  @ApiOperation({ summary: '恢复已删除的办公用房' })
  async restore(@Param('id', ParseIntPipe) id: number) {
    return this.officeService.restore(id);
  }
}
