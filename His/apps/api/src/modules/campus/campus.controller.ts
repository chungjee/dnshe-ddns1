import { Controller, Get, Post, Body, Param, Put, Delete, Query, UseGuards, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CampusService } from './campus.service';
import { CreateCampusDto, UpdateCampusDto, QueryCampusDto } from './dto/campus.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { Cache } from '../../common/cache/cache.decorator';

@ApiTags('campuses')
@Controller('campuses')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class CampusController {
  constructor(private campusService: CampusService) {}

  @Get()
  @Permissions('campus:list')
  @Cache({ ttl: 300 }) // 缓存 5 分钟
  @ApiOperation({ summary: '获取校区列表' })
  async findAll(@Query() query: QueryCampusDto) {
    return this.campusService.findAll(query);
  }

  @Get(':id')
  @Permissions('campus:view')
  @Cache({ ttl: 600 }) // 缓存 10 分钟
  @ApiOperation({ summary: '获取校区详情' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.campusService.findOne(id);
  }

  @Post()
  @Permissions('campus:create')
  @ApiOperation({ summary: '创建校区' })
  async create(@Body() dto: CreateCampusDto) {
    return this.campusService.create(dto);
  }

  @Put(':id')
  @Permissions('campus:update')
  @ApiOperation({ summary: '更新校区' })
  async update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateCampusDto) {
    return this.campusService.update(id, dto);
  }

  @Delete(':id')
  @Permissions('campus:delete')
  @ApiOperation({ summary: '删除校区' })
  async remove(@Param('id', ParseIntPipe) id: number) {
    return this.campusService.remove(id);
  }
}
