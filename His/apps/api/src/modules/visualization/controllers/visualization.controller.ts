import { Controller, Get, Post, Put, Delete, Param, Body, Query, UseGuards, HttpStatus, Res, UseInterceptors, UploadedFile } from '@nestjs/common';
import { Response } from 'express';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery, ApiBody, ApiConsumes } from '@nestjs/swagger';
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
@Controller('visualization')
export class VisualizationController {
  constructor(private readonly visualizationService: VisualizationService) {}

  // 公开的读取接口（不需要登录）
  @Get('data/:scopeType/:scopeId')
  @ApiOperation({ summary: '获取可视化数据（公开）' })
  @ApiResponse({ status: 200, type: VisualizationData, description: '返回可视化数据' })
  @ApiParam({ name: 'scopeType', enum: ['campus', 'building', 'floor'], description: '作用域类型' })
  @ApiParam({ name: 'scopeId', type: 'number', description: '作用域 ID' })
  async getVisualizationData(
    @Param('scopeType') scopeType: 'campus' | 'building' | 'floor',
    @Param('scopeId') scopeId: number
  ): Promise<VisualizationData> {
    return this.visualizationService.getVisualizationData(scopeType, scopeId);
  }

  @Get('elements/:planId')
  @ApiOperation({ summary: '获取平面图元素（公开）' })
  @ApiResponse({ status: 200, type: [PlanElement], description: '返回平面图元素列表' })
  @ApiParam({ name: 'planId', type: 'number', description: '平面图 ID' })
  async getPlanElements(@Param('planId') planId: number): Promise<PlanElement[]> {
    return this.visualizationService.getPlanElements(planId);
  }

  @Get('regions/:planId')
  @ApiOperation({ summary: '获取平面图区域（公开）' })
  @ApiResponse({ status: 200, type: [PlanRegion], description: '返回平面图区域列表' })
  @ApiParam({ name: 'planId', type: 'number', description: '平面图 ID' })
  async getPlanRegions(@Param('planId') planId: number): Promise<PlanRegion[]> {
    return this.visualizationService.getPlanRegions(planId);
  }

  // 需要认证的写入接口
  @Post('data')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: '创建可视化数据（需要登录）' })
  @ApiResponse({ status: 201, type: VisualizationData, description: '创建成功' })
  async createVisualizationData(
    @Body() createDto: CreateVisualizationDataDto
  ): Promise<VisualizationData> {
    return this.visualizationService.createVisualizationData(createDto);
  }

  @Put('data/:id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: '更新可视化数据（需要登录）' })
  @ApiResponse({ status: 200, type: VisualizationData, description: '更新成功' })
  @ApiParam({ name: 'id', type: 'number', description: '可视化数据 ID' })
  async updateVisualizationData(
    @Param('id') id: number,
    @Body() updateDto: UpdateVisualizationDataDto
  ): Promise<VisualizationData> {
    return this.visualizationService.updateVisualizationData(id, updateDto);
  }

  @Post('elements')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: '创建平面图元素（需要登录）' })
  @ApiResponse({ status: 201, type: PlanElement, description: '创建成功' })
  async createPlanElement(@Body() createDto: CreatePlanElementDto): Promise<PlanElement> {
    return this.visualizationService.createPlanElement(createDto);
  }

  @Post('elements/batch')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: '批量创建平面图元素（需要登录）' })
  @ApiResponse({ status: 201, type: [PlanElement], description: '批量创建成功' })
  async createPlanElements(@Body() createDtos: CreatePlanElementDto[]): Promise<PlanElement[]> {
    return this.visualizationService.createPlanElements(createDtos);
  }

  @Post('regions')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: '创建平面图区域（需要登录）' })
  @ApiResponse({ status: 201, type: PlanRegion, description: '创建成功' })
  async createPlanRegion(@Body() createDto: CreatePlanRegionDto): Promise<PlanRegion> {
    return this.visualizationService.createPlanRegion(createDto);
  }

  @Post('regions/batch')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: '批量创建平面图区域（需要登录）' })
  @ApiResponse({ status: 201, type: [PlanRegion], description: '批量创建成功' })
  async createPlanRegions(@Body() createDtos: CreatePlanRegionDto[]): Promise<PlanRegion[]> {
    return this.visualizationService.createPlanRegions(createDtos);
  }

  @Delete('data/:id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: '删除可视化数据（需要登录）' })
  @ApiResponse({ status: 200, description: '删除成功' })
  @ApiParam({ name: 'id', type: 'number', description: '可视化数据 ID' })
  async deleteVisualizationData(@Param('id') id: number): Promise<void> {
    return this.visualizationService.deleteVisualizationData(id);
  }

  @Get('export/dxf/:id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: '导出 DXF 文件（需要登录）' })
  @ApiResponse({ status: 200, description: 'DXF 文件' })
  @ApiParam({ name: 'id', type: 'number', description: '可视化数据 ID' })
  async exportDxf(
    @Param('id') id: number,
    @Res() res: Response
  ) {
    const dxfBuffer = await this.visualizationService.exportToDxf({ id });
    res.set({
      'Content-Type': 'application/dxf',
      'Content-Disposition': `attachment; filename="export_${id}.dxf"`,
    });
    return res.send(dxfBuffer);
  }

  @Post('upload')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: '上传 SVG 文件（需要登录）' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'SVG 文件',
        },
        targetType: {
          type: 'string',
          enum: ['campus', 'building', 'floor', 'room'],
          description: '绑定类型',
        },
        targetId: {
          type: 'number',
          description: '目标 ID',
        },
        scale: {
          type: 'number',
          description: '比例尺',
          default: 1,
        },
        offsetX: {
          type: 'number',
          description: 'X 偏移',
          default: 0,
        },
        offsetY: {
          type: 'number',
          description: 'Y 偏移',
          default: 0,
        },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file', {
    limits: {
      fileSize: 10 * 1024 * 1024, // 10MB
    },
  }))
  @ApiResponse({ status: 201, description: '上传成功' })
  async uploadSvgFile(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: {
      targetType: 'campus' | 'building' | 'floor' | 'room';
      targetId: number;
      scale?: string;
      offsetX?: string;
      offsetY?: string;
    }
  ) {
    const fileContent = file.buffer.toString('utf-8');
    return this.visualizationService.uploadSvgFile({
      fileContent,
      fileName: file.originalname,
      targetType: body.targetType,
      targetId: parseInt(body.targetId as any, 10),
      scale: body.scale ? parseFloat(body.scale) : 1,
      offsetX: body.offsetX ? parseFloat(body.offsetX) : 0,
      offsetY: body.offsetY ? parseFloat(body.offsetY) : 0,
    });
  }
}
