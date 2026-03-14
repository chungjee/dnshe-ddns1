import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsNumber, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateBuildingDto {
  @ApiProperty({ description: '校区 ID', example: 1 })
  @IsNumber()
  campusId: number;

  @ApiProperty({ description: '楼栋名称', example: '第一教学楼' })
  @IsString()
  name: string;

  @ApiProperty({ description: '楼栋编码', example: 'BUILDING_001' })
  @IsString()
  code: string;

  @ApiProperty({ description: '楼栋类型', enum: ['dormitory', 'office', 'commercial', 'other'] })
  @IsEnum(['dormitory', 'office', 'commercial', 'other'])
  buildingType: string;

  @ApiProperty({ description: '总层数', required: false })
  @IsOptional()
  @IsNumber()
  totalFloors?: number;

  @ApiProperty({ description: '总房间数', required: false })
  @IsOptional()
  @IsNumber()
  totalRooms?: number;

  @ApiProperty({ description: '建筑面积', required: false })
  @IsOptional()
  @IsNumber()
  area?: number;

  @ApiProperty({ description: '建造年份', required: false })
  @IsOptional()
  @IsNumber()
  yearBuilt?: number;

  @ApiProperty({ description: '平面图 ID', required: false })
  @IsOptional()
  @IsNumber()
  floorPlanId?: number;
}

export class UpdateBuildingDto {
  @ApiProperty({ description: '校区 ID', required: false })
  @IsOptional()
  @IsNumber()
  campusId?: number;

  @ApiProperty({ description: '楼栋名称', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ description: '楼栋编码', required: false })
  @IsOptional()
  @IsString()
  code?: string;

  @ApiProperty({ description: '楼栋类型', required: false, enum: ['dormitory', 'office', 'commercial', 'other'] })
  @IsOptional()
  @IsEnum(['dormitory', 'office', 'commercial', 'other'])
  buildingType?: string;

  @ApiProperty({ description: '总层数', required: false })
  @IsOptional()
  @IsNumber()
  totalFloors?: number;

  @ApiProperty({ description: '总房间数', required: false })
  @IsOptional()
  @IsNumber()
  totalRooms?: number;

  @ApiProperty({ description: '建筑面积', required: false })
  @IsOptional()
  @IsNumber()
  area?: number;

  @ApiProperty({ description: '建造年份', required: false })
  @IsOptional()
  @IsNumber()
  yearBuilt?: number;

  @ApiProperty({ description: '平面图 ID', required: false })
  @IsOptional()
  @IsNumber()
  floorPlanId?: number;
}

export class QueryBuildingDto {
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

  @ApiProperty({ description: '校区 ID', required: false })
  @IsOptional()
  @IsNumber()
  campusId?: number;

  @ApiProperty({ description: '关键词搜索', required: false })
  @IsOptional()
  @IsString()
  keyword?: string;

  @ApiProperty({ description: '楼栋类型', required: false, enum: ['dormitory', 'office', 'commercial', 'other'] })
  @IsOptional()
  @IsEnum(['dormitory', 'office', 'commercial', 'other'])
  buildingType?: string;
}
