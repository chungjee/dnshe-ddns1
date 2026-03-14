import { IsEnum, IsInt, IsString, IsOptional, IsObject, ValidateNested } from 'class-validator';
import { PlanType, ViewMode } from '../entities/visualization-data.entity';
import { ElementType, ElementSource } from '../entities/plan-element.entity';
import { RegionType } from '../entities/plan-region.entity';

export class CreateVisualizationDataDto {
  @IsEnum(['campus', 'building', 'floor'])
  scopeType: 'campus' | 'building' | 'floor';

  @IsInt()
  scopeId: number;

  @IsOptional()
  @IsEnum(PlanType)
  planType?: PlanType;

  @IsOptional()
  @IsString()
  filePath?: string;

  @IsOptional()
  @IsString()
  thumbnailPath?: string;

  @IsOptional()
  @IsInt()
  scale?: number;

  @IsOptional()
  @IsInt()
  offsetX?: number;

  @IsOptional()
  @IsInt()
  offsetY?: number;

  @IsOptional()
  @IsEnum(ViewMode)
  viewMode?: ViewMode;
}

export class UpdateVisualizationDataDto {
  @IsOptional()
  @IsEnum(PlanType)
  planType?: PlanType;

  @IsOptional()
  @IsString()
  filePath?: string;

  @IsOptional()
  @IsString()
  thumbnailPath?: string;

  @IsOptional()
  @IsInt()
  scale?: number;

  @IsOptional()
  @IsInt()
  offsetX?: number;

  @IsOptional()
  @IsInt()
  offsetY?: number;

  @IsOptional()
  @IsEnum(ViewMode)
  viewMode?: ViewMode;
}

export class CreatePlanElementDto {
  @IsInt()
  floorPlanId: number;

  @IsEnum(ElementType)
  elementType: ElementType;

  @IsOptional()
  @IsString()
  layerName?: string;

  @IsObject()
  coordinates: any;

  @IsOptional()
  @IsObject()
  properties?: any;

  @IsOptional()
  @IsEnum(ElementSource)
  source?: ElementSource;
}

export class CreatePlanRegionDto {
  @IsInt()
  floorPlanId: number;

  @IsInt()
  roomId: number;

  @IsOptional()
  @IsEnum(RegionType)
  regionType?: RegionType;

  @IsObject()
  coordinates: any;

  @IsString()
  label: string;
}