import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsInt, IsNumber, IsObject, IsLatitude, IsLongitude } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateCampusDto {
  @ApiProperty({ description: '校区名称', example: '主校区' })
  @IsString()
  name: string;

  @ApiProperty({ description: '校区编码', example: 'MAIN_CAMPUS' })
  @IsString()
  code: string;

  @ApiProperty({ description: '地址', required: false })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({ description: '纬度', required: false })
  @IsOptional()
  @IsLatitude()
  latitude?: number;

  @ApiProperty({ description: '经度', required: false })
  @IsOptional()
  @IsLongitude()
  longitude?: number;

  // 高德地图配置
  @ApiProperty({ description: '高德地图中心点经度', required: false })
  @IsOptional()
  @IsNumber()
  amapCenterX?: number;

  @ApiProperty({ description: '高德地图中心点纬度', required: false })
  @IsOptional()
  @IsNumber()
  amapCenterY?: number;

  @ApiProperty({ description: '高德地图缩放级别', required: false, default: 14 })
  @IsOptional()
  @IsInt()
  amapZoom?: number;

  @ApiProperty({ description: '高德地图完整配置 (JSON)', required: false })
  @IsOptional()
  @IsObject()
  amapConfig?: any;

  @ApiProperty({ description: '地图图片路径', required: false })
  @IsOptional()
  @IsString()
  mapImage?: string;
}

export class UpdateCampusDto {
  @ApiProperty({ description: '校区名称', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ description: '校区编码', required: false })
  @IsOptional()
  @IsString()
  code?: string;

  @ApiProperty({ description: '地址', required: false })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({ description: '纬度', required: false })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  latitude?: number;

  @ApiProperty({ description: '经度', required: false })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  longitude?: number;

  // 高德地图配置
  @ApiProperty({ description: '高德地图中心点经度', required: false })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  amapCenterX?: number;

  @ApiProperty({ description: '高德地图中心点纬度', required: false })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  amapCenterY?: number;

  @ApiProperty({ description: '高德地图缩放级别', required: false })
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  amapZoom?: number;

  @ApiProperty({ description: '高德地图完整配置 (JSON)', required: false })
  @IsOptional()
  @IsObject()
  amapConfig?: any;

  @ApiProperty({ description: '地图图片路径', required: false })
  @IsOptional()
  @IsString()
  mapImage?: string;
}

export class QueryCampusDto {
  @ApiProperty({ description: '页码', required: false, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  page?: number = 1;

  @ApiProperty({ description: '每页数量', required: false, default: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  limit?: number = 10;

  @ApiProperty({ description: '关键词搜索', required: false })
  @IsOptional()
  @IsString()
  keyword?: string;

  @ApiProperty({ description: '校区编码', required: false })
  @IsOptional()
  @IsString()
  code?: string;
}
