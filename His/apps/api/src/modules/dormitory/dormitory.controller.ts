import { Controller, Get, Post, Body, Param, Put, Delete, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { DormitoryService } from './dormitory.service';
import { CreateDormitoryDto, UpdateDormitoryDto, QueryDormitoryDto } from './dto/dormitory.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('dormitory')
@Controller('dormitory')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class DormitoryController {
  constructor(private dormitoryService: DormitoryService) {}

  @Get()
  @ApiOperation({ summary: '获取宿舍列表' })
  async findAll(@Query() query: QueryDormitoryDto) {
    return this.dormitoryService.findAll(query.page, query.limit, {
      roomId: query.roomId,
      keyword: query.keyword,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: '获取宿舍详情' })
  async findOne(@Param('id') id: number) {
    return this.dormitoryService.findOne(+id);
  }

  @Post()
  @ApiOperation({ summary: '创建宿舍' })
  async create(@Body() createDormitoryDto: CreateDormitoryDto) {
    return this.dormitoryService.create(createDormitoryDto);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新宿舍' })
  async update(@Param('id') id: number, @Body() updateDormitoryDto: UpdateDormitoryDto) {
    return this.dormitoryService.update(+id, updateDormitoryDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除宿舍' })
  async remove(@Param('id') id: number) {
    return this.dormitoryService.remove(+id);
  }
}
