import { Controller, Get, Post, Body, Param, Put, Delete, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AssetService } from './asset.service';
import { CreateAssetDto, UpdateAssetDto, QueryAssetDto } from './dto/asset.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('assets')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('assets')
export class AssetController {
  constructor(private assetService: AssetService) {}

  @Get()
  @ApiOperation({ summary: '获取资产列表' })
  async findAll(@Query() query: QueryAssetDto) {
    return this.assetService.findAll(query);
  }

  @Get('stats/status')
  @ApiOperation({ summary: '获取资产状态统计' })
  async getStatusStats() {
    return this.assetService.getStatusStats();
  }

  @Get('stats/category')
  @ApiOperation({ summary: '获取资产分类统计' })
  async getCategoryStats() {
    return this.assetService.getCategoryStats();
  }

  @Get(':id')
  @ApiOperation({ summary: '获取资产详情' })
  async findOne(@Param('id') id: number) {
    return this.assetService.findOne(+id);
  }

  @Get('by-room/:roomId')
  @ApiOperation({ summary: '查询房间内所有资产' })
  async findByRoom(@Param('roomId') roomId: number) {
    return this.assetService.findByRoom(+roomId);
  }

  @Get('find-room/:assetCode')
  @ApiOperation({ summary: '通过资产编码找房间' })
  async findByCode(@Param('assetCode') assetCode: string) {
    return this.assetService.findByCode(assetCode);
  }

  @Post()
  @ApiOperation({ summary: '创建资产' })
  async create(@Body() createAssetDto: CreateAssetDto) {
    return this.assetService.create(createAssetDto);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新资产' })
  async update(@Param('id') id: number, @Body() updateAssetDto: UpdateAssetDto) {
    return this.assetService.update(+id, updateAssetDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除资产' })
  async remove(@Param('id') id: number) {
    return this.assetService.remove(+id);
  }

  @Post(':id/maintenance')
  @ApiOperation({ summary: '登记资产维护' })
  async registerMaintenance(@Param('id') id: number, @Body() body: { lastMaintenanceDate: string }) {
    return this.assetService.update(+id, { 
      status: 'normal',
      lastMaintenanceDate: body.lastMaintenanceDate 
    });
  }

  @Post(':id/transfer')
  @ApiOperation({ summary: '资产转移（换房间）' })
  async transfer(@Param('id') id: number, @Body() body: { roomId: number }) {
    return this.assetService.update(+id, { roomId: body.roomId });
  }

  @Post(':id/scrap')
  @ApiOperation({ summary: '资产报废' })
  async scrap(@Param('id') id: number) {
    return this.assetService.update(+id, { status: 'scrap' });
  }
}
