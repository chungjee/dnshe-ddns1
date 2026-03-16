import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { VisualizationData, ViewMode, PlanType } from '../entities/visualization-data.entity';
import { PlanElement } from '../entities/plan-element.entity';
import { PlanRegion } from '../entities/plan-region.entity';
import { 
  CreateVisualizationDataDto, 
  UpdateVisualizationDataDto, 
  CreatePlanElementDto, 
  CreatePlanRegionDto 
} from '../dto/visualization.dto';

@Injectable()
export class VisualizationService {
  constructor(
    @InjectRepository(VisualizationData)
    private readonly visualizationDataRepository: Repository<VisualizationData>,
    @InjectRepository(PlanElement)
    private readonly planElementRepository: Repository<PlanElement>,
    @InjectRepository(PlanRegion)
    private readonly planRegionRepository: Repository<PlanRegion>
  ) {}

  async getVisualizationData(scopeType: 'campus' | 'building' | 'floor', scopeId: number): Promise<VisualizationData> {
    const visualizationData = await this.visualizationDataRepository.findOne({
      where: { scopeType, scopeId },
      withDeleted: true
    });

    if (!visualizationData || visualizationData.deletedAt) {
      throw new NotFoundException(`Visualization data not found for ${scopeType} ${scopeId}`);
    }

    return visualizationData;
  }

  async createVisualizationData(createDto: CreateVisualizationDataDto): Promise<VisualizationData> {
    const existing = await this.visualizationDataRepository.findOne({
      where: { scopeType: createDto.scopeType, scopeId: createDto.scopeId },
      withDeleted: true
    });

    if (existing && !existing.deletedAt) {
      // 如果已存在且未删除，更新而不是创建
      return this.updateVisualizationData(existing.id, createDto);
    }

    const visualizationData = this.visualizationDataRepository.create(createDto);
    return this.visualizationDataRepository.save(visualizationData);
  }

  async updateVisualizationData(id: number, updateDto: UpdateVisualizationDataDto): Promise<VisualizationData> {
    const visualizationData = await this.visualizationDataRepository.findOne({
      where: { id },
      withDeleted: true
    });

    if (!visualizationData || visualizationData.deletedAt) {
      throw new NotFoundException(`Visualization data not found with id ${id}`);
    }

    Object.assign(visualizationData, updateDto);
    return this.visualizationDataRepository.save(visualizationData);
  }

  async getPlanElements(planId: number): Promise<PlanElement[]> {
    const elements = await this.planElementRepository.find({
      where: { floorPlanId: planId },
      withDeleted: true,
      order: { createdAt: 'ASC' }
    });

    return elements.filter(element => !element.deletedAt);
  }

  async createPlanElement(createDto: CreatePlanElementDto): Promise<PlanElement> {
    const planElement = this.planElementRepository.create(createDto);
    return this.planElementRepository.save(planElement);
  }

  async createPlanElements(createDtos: CreatePlanElementDto[]): Promise<PlanElement[]> {
    const planElements = this.planElementRepository.create(createDtos);
    return this.planElementRepository.save(planElements);
  }

  async getPlanRegions(planId: number): Promise<PlanRegion[]> {
    const regions = await this.planRegionRepository.find({
      where: { floorPlanId: planId },
      withDeleted: true,
      order: { createdAt: 'ASC' }
    });

    return regions.filter(region => !region.deletedAt);
  }

  async createPlanRegion(createDto: CreatePlanRegionDto): Promise<PlanRegion> {
    const planRegion = this.planRegionRepository.create(createDto);
    return this.planRegionRepository.save(planRegion);
  }

  async createPlanRegions(createDtos: CreatePlanRegionDto[]): Promise<PlanRegion[]> {
    const planRegions = this.planRegionRepository.create(createDtos);
    return this.planRegionRepository.save(planRegions);
  }

  async deleteVisualizationData(id: number): Promise<void> {
    const visualizationData = await this.visualizationDataRepository.findOne({
      where: { id },
      withDeleted: true
    });

    if (!visualizationData || visualizationData.deletedAt) {
      throw new NotFoundException(`Visualization data not found with id ${id}`);
    }

    await this.visualizationDataRepository.softRemove(visualizationData);
  }

  async exportToDxf(exportData: any): Promise<Buffer> {
    // TODO: 实现DXF生成逻辑
    // 这里需要调用Python微服务或使用Node.js的DXF库
    const dxfContent = `999\nDXF Export from HIS2026\n0\nSECTION\n2\nHEADER\n9\n$ACADVER\n1\nAC1027\n0\nENDSEC\n0\nSECTION\n2\nENTITIES\n0\nENDSEC\n0\nEOF`;
    return Buffer.from(dxfContent, 'utf8');
  }

  async uploadSvgFile(data: {
    fileContent: string;
    fileName: string;
    targetType: 'campus' | 'building' | 'floor' | 'room';
    targetId: number;
    scale?: number;
    offsetX?: number;
    offsetY?: number;
  }) {
    const { targetType, targetId, fileContent, fileName, scale = 1, offsetX = 0, offsetY = 0 } = data;

    // 查找或创建可视化数据
    let vizData = await this.visualizationDataRepository.findOne({
      where: {
        scopeType: targetType as 'campus' | 'building' | 'floor',
        scopeId: targetId
      }
    });

    if (!vizData) {
      vizData = this.visualizationDataRepository.create({
      planType: PlanType.SVG,
        scopeType: targetType as 'campus' | 'building' | 'floor',
        scopeId: targetId,
        viewMode: ViewMode.SVG,
        svgContent: fileContent,
        name: fileName
      });
      vizData = await this.visualizationDataRepository.save(vizData);
    } else {
      vizData.svgContent = fileContent;
      vizData.name = fileName;
      vizData.viewMode = ViewMode.SVG;
      vizData = await this.visualizationDataRepository.save(vizData);
    }

    // TODO: 解析 SVG 并创建 PlanElements 和 PlanRegions
    // 这里需要解析 SVG 文件，提取路径、矩形等元素
    // 并转换为 PlanElement 和 PlanRegion 实体

    return {
      id: vizData.id,
      message: 'SVG 文件上传成功',
      visualizationData: vizData
    };
  }
}
