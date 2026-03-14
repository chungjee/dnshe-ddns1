import { Controller, Get, Post, Body, Param, Put, Delete, Query, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CampusService } from './campus.service';
import { CreateCampusDto, UpdateCampusDto, QueryCampusDto } from './dto/campus.dto';

@ApiTags('campuses')
@Controller('campuses')
export class CampusController {
  constructor(private campusService: CampusService) {}

  @Get()
  @ApiOperation({ summary: '获取校区列表' })
  async findAll(@Query() query: QueryCampusDto) {
    return this.campusService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取校区详情' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.campusService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: '创建校区' })
  async create(@Body() dto: CreateCampusDto) {
    return this.campusService.create(dto);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新校区' })
  async update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateCampusDto) {
    return this.campusService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除校区' })
  async remove(@Param('id', ParseIntPipe) id: number) {
    return this.campusService.remove(id);
  }
}
