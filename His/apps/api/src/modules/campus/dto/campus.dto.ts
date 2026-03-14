import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsInt, IsLatitude, IsLongitude } from 'class-validator';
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
  @IsInt()
  @Type(() => Number)
  latitude?: number;

  @ApiProperty({ description: '经度', required: false })
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  longitude?: number;

  @ApiProperty({ description: '地图图片路径', required: false })
  @IsOptional()
  @IsString()
  mapImage?: string;
}

export class QueryCampusDto {
  @ApiProperty({ description: '页码', required: false, default: 1 })
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  page?: number = 1;

  @ApiProperty({ description: '每页数量', required: false, default: 10 })
  @IsOptional()
  @IsInt()
  @Type(() => Number)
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
