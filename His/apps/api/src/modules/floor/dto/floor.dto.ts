import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateFloorDto {
  @ApiProperty({ description: '楼栋 ID', example: 1 })
  @IsNumber()
  buildingId: number;

  @ApiProperty({ description: '楼层号', example: 1 })
  @IsNumber()
  floorNumber: number;

  @ApiProperty({ description: '楼层面积', required: false })
  @IsOptional()
  @IsNumber()
  area?: number;

  @ApiProperty({ description: '房间数量', required: false })
  @IsOptional()
  @IsNumber()
  roomCount?: number;

  @ApiProperty({ description: '平面图图片路径', required: false })
  @IsOptional()
  @IsString()
  floorPlanImage?: string;
}

export class UpdateFloorDto {
  @ApiProperty({ description: '楼栋 ID', required: false })
  @IsOptional()
  @IsNumber()
  buildingId?: number;

  @ApiProperty({ description: '楼层号', required: false })
  @IsOptional()
  @IsNumber()
  floorNumber?: number;

  @ApiProperty({ description: '楼层面积', required: false })
  @IsOptional()
  @IsNumber()
  area?: number;

  @ApiProperty({ description: '房间数量', required: false })
  @IsOptional()
  @IsNumber()
  roomCount?: number;

  @ApiProperty({ description: '平面图图片路径', required: false })
  @IsOptional()
  @IsString()
  floorPlanImage?: string;
}

export class QueryFloorDto {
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

  @ApiProperty({ description: '楼栋 ID', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  buildingId?: number;
}
