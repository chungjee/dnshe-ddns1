import { Controller, Get, Post, Put, Delete, Param, Body, Query, UseGuards, HttpStatus, Res, Header } from '@nestjs/common';
import { Response } from 'express';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery } from '@nestjs/swagger';
import { VisualizationService } from '../services/visualization.service';
import { 
  CreateVisualizationDataDto, 
  UpdateVisualizationDataDto, 
  CreatePlanElementDto, 
  CreatePlanRegionDto 
} from '../dto/visualization.dto';
import { VisualizationData } from '../entities/visualization-data.entity';
import { PlanElement } from '../entities/plan-element.entity';
import { PlanRegion } from '../entities/plan-region.entity';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

@ApiTags('Visualization')
@UseGuards(JwtAuthGuard)
@Controller('visualization')
export class VisualizationController {
  constructor(private readonly visualizationService: VisualizationService) {}

  @Get('data/:scopeType/:scopeId')
  @ApiOperation({ summary: '获取可视化数据' })
  @ApiResponse({ status: 200, type: VisualizationData, description: '返回可视化数据' })
  @ApiParam({ name: 'scopeType', enum: ['campus', 'building', 'floor'], description: '作用域类型' })
  @ApiParam({ name: 'scopeId', type: 'number', description: '作用域ID' })
  async getVisualizationData(
    @Param('scopeType') scopeType: 'campus' | 'building' | 'floor',
    @Param('scopeId') scopeId: number
  ): Promise<VisualizationData> {
    return this.visualizationService.getVisualizationData(scopeType, scopeId);
  }

  @Post('data')
  @ApiOperation({ summary: '创建可视化数据' })
  @ApiResponse({ status: 201, type: VisualizationData, description: '创建成功' })
  async createVisualizationData(
    @Body() createDto: CreateVisualizationDataDto
  ): Promise<VisualizationData> {
    return this.visualizationService.createVisualizationData(createDto);
  }

  @Put('data/:id')
  @ApiOperation({ summary: '更新可视化数据' })
  @ApiResponse({ status: 200, type: VisualizationData, description: '更新成功' })
  @ApiParam({ name: 'id', type: 'number', description: '可视化数据ID' })
  async updateVisualizationData(
    @Param('id') id: number,
    @Body() updateDto: UpdateVisualizationDataDto
  ): Promise<VisualizationData> {
    return this.visualizationService.updateVisualizationData(id, updateDto);
  }

  @Get('elements/:planId')
  @ApiOperation({ summary: '获取平面图元素' })
  @ApiResponse({ status: 200, type: [PlanElement], description: '返回平面图元素列表' })
  @ApiParam({ name: 'planId', type: 'number', description: '平面图ID' })
  async getPlanElements(@Param('planId') planId: number): Promise<PlanElement[]> {
    return this.visualizationService.getPlanElements(planId);
  }

  @Post('elements')
  @ApiOperation({ summary: '创建平面图元素' })
  @ApiResponse({ status: 201, type: PlanElement, description: '创建成功' })
  async createPlanElement(@Body() createDto: CreatePlanElementDto): Promise<PlanElement> {
    return this.visualizationService.createPlanElement(createDto);
  }

  @Post('elements/batch')
  @ApiOperation({ summary: '批量创建平面图元素' })
  @ApiResponse({ status: 201, type: [PlanElement], description: '批量创建成功' })
  async createPlanElements(@Body() createDtos: CreatePlanElementDto[]): Promise<PlanElement[]> {
    return this.visualizationService.createPlanElements(createDtos);
  }

  @Get('regions/:planId')
  @ApiOperation({ summary: '获取平面图区域' })
  @ApiResponse({ status: 200, type: [PlanRegion], description: '返回平面图区域列表' })
  @ApiParam({ name: 'planId', type: 'number', description: '平面图ID' })
  async getPlanRegions(@Param('planId') planId: number): Promise<PlanRegion[]> {
    return this.visualizationService.getPlanRegions(planId);
  }

  @Post('regions')
  @ApiOperation({ summary: '创建平面图区域' })
  @ApiResponse({ status: 201, type: PlanRegion, description: '创建成功' })
  async createPlanRegion(@Body() createDto: CreatePlanRegionDto): Promise<PlanRegion> {
    return this.visualizationService.createPlanRegion(createDto);
  }

  @Post('regions/batch')
  @ApiOperation({ summary: '批量创建平面图区域' })
  @ApiResponse({ status: 201, type: [PlanRegion], description: '批量创建成功' })
  async createPlanRegions(@Body() createDtos: CreatePlanRegionDto[]): Promise<PlanRegion[]> {
    return this.visualizationService.createPlanRegions(createDtos);
  }

  @Delete('data/:id')
  @ApiOperation({ summary: '删除可视化数据' })
  @ApiResponse({ status: 200, description: '删除成功' })
  @ApiParam({ name: 'id', type: 'number', description: '可视化数据ID' })
  async deleteVisualizationData(@Param('id') id: number): Promise<void> {
    await this.visualizationService.deleteVisualizationData(id);
  }

  @Post('dxf/export')
  @ApiOperation({ summary: '导出为DXF文件' })
  @ApiResponse({ status: 200, description: 'DXF文件' })
  @Header('Content-Type', 'application/octet-stream')
  @Header('Content-Disposition', 'attachment; filename="floor_plan.dxf"')
  async exportToDxf(@Body() exportData: any, @Res() res: Response): Promise<void> {
    const dxfBuffer = await this.visualizationService.exportToDxf(exportData);
    res.set({
      'Content-Type': 'application/octet-stream',
      'Content-Disposition': `attachment; filename="${exportData.fileName || 'floor_plan.dxf'}"`
    });
    res.send(dxfBuffer);
  }

  @Post('upload')
  @ApiOperation({ summary: '上传 SVG 文件' })
  @ApiResponse({ status: 201, description: '上传成功' })
  async uploadSvgFile(
    @Body() body: {
      fileContent: string;
      fileName: string;
      targetType: 'campus' | 'building' | 'floor' | 'room';
      targetId: number;
      scale?: number;
      offsetX?: number;
      offsetY?: number;
    }
  ) {
    return this.visualizationService.uploadSvgFile(body);
  }
}
