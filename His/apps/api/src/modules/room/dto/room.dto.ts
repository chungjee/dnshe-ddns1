import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsNumber, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateRoomDto {
  @ApiProperty({ description: '校区 ID', example: 1 })
  @IsNumber()
  campusId: number;

  @ApiProperty({ description: '楼栋 ID', example: 1 })
  @IsNumber()
  buildingId: number;

  @ApiProperty({ description: '楼层 ID', example: 1 })
  @IsNumber()
  floorId: number;

  @ApiProperty({ description: '房间号', example: '101' })
  @IsString()
  roomNumber: string;

  @ApiProperty({ description: '房间名称', required: false })
  @IsOptional()
  @IsString()
  roomName?: string;

  @ApiProperty({ description: '房间类型', enum: ['standard', 'suite', 'single', 'double', 'lab', 'classroom', 'office', 'commercial'], default: 'standard' })
  @IsEnum(['standard', 'suite', 'single', 'double', 'lab', 'classroom', 'office', 'commercial'])
  roomType: string;

  @ApiProperty({ description: '用途类型', enum: ['staff_housing', 'dormitory', 'office', 'commercial', 'other'], default: 'other' })
  @IsEnum(['staff_housing', 'dormitory', 'office', 'commercial', 'other'])
  usageType: string;

  @ApiProperty({ description: '面积', required: false })
  @IsOptional()
  @IsNumber()
  area?: number;

  @ApiProperty({ description: '状态', enum: ['available', 'occupied', 'maintenance', 'reserved'], default: 'available' })
  @IsEnum(['available', 'occupied', 'maintenance', 'reserved'])
  status: string;

  @ApiProperty({ description: '当前入住人 ID', required: false })
  @IsOptional()
  @IsNumber()
  currentOccupantId?: number;

  @ApiProperty({ description: '平面图 X 坐标', required: false })
  @IsOptional()
  @IsNumber()
  floorPlanX?: number;

  @ApiProperty({ description: '平面图 Y 坐标', required: false })
  @IsOptional()
  @IsNumber()
  floorPlanY?: number;

  @ApiProperty({ description: '平面图宽度', required: false })
  @IsOptional()
  @IsNumber()
  floorPlanWidth?: number;

  @ApiProperty({ description: '平面图高度', required: false })
  @IsOptional()
  @IsNumber()
  floorPlanHeight?: number;
}

export class UpdateRoomDto {
  @ApiProperty({ description: '校区 ID', required: false })
  @IsOptional()
  @IsNumber()
  campusId?: number;

  @ApiProperty({ description: '楼栋 ID', required: false })
  @IsOptional()
  @IsNumber()
  buildingId?: number;

  @ApiProperty({ description: '楼层 ID', required: false })
  @IsOptional()
  @IsNumber()
  floorId?: number;

  @ApiProperty({ description: '房间号', required: false })
  @IsOptional()
  @IsString()
  roomNumber?: string;

  @ApiProperty({ description: '房间名称', required: false })
  @IsOptional()
  @IsString()
  roomName?: string;

  @ApiProperty({ description: '房间类型', required: false, enum: ['standard', 'suite', 'single', 'double', 'lab', 'classroom', 'office', 'commercial'] })
  @IsOptional()
  @IsEnum(['standard', 'suite', 'single', 'double', 'lab', 'classroom', 'office', 'commercial'])
  roomType?: string;

  @ApiProperty({ description: '用途类型', required: false, enum: ['staff_housing', 'dormitory', 'office', 'commercial', 'other'] })
  @IsOptional()
  @IsEnum(['staff_housing', 'dormitory', 'office', 'commercial', 'other'])
  usageType?: string;

  @ApiProperty({ description: '面积', required: false })
  @IsOptional()
  @IsNumber()
  area?: number;

  @ApiProperty({ description: '状态', required: false, enum: ['available', 'occupied', 'maintenance', 'reserved'] })
  @IsOptional()
  @IsEnum(['available', 'occupied', 'maintenance', 'reserved'])
  status?: string;

  @ApiProperty({ description: '当前入住人 ID', required: false })
  @IsOptional()
  @IsNumber()
  currentOccupantId?: number;

  @ApiProperty({ description: '平面图 X 坐标', required: false })
  @IsOptional()
  @IsNumber()
  floorPlanX?: number;

  @ApiProperty({ description: '平面图 Y 坐标', required: false })
  @IsOptional()
  @IsNumber()
  floorPlanY?: number;

  @ApiProperty({ description: '平面图宽度', required: false })
  @IsOptional()
  @IsNumber()
  floorPlanWidth?: number;

  @ApiProperty({ description: '平面图高度', required: false })
  @IsOptional()
  @IsNumber()
  floorPlanHeight?: number;
}

export class QueryRoomDto {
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

  @ApiProperty({ description: '楼栋 ID', required: false })
  @IsOptional()
  @IsNumber()
  buildingId?: number;

  @ApiProperty({ description: '楼层 ID', required: false })
  @IsOptional()
  @IsNumber()
  floorId?: number;

  @ApiProperty({ description: '关键词搜索', required: false })
  @IsOptional()
  @IsString()
  keyword?: string;

  @ApiProperty({ description: '房间类型', required: false })
  @IsOptional()
  @IsEnum(['standard', 'suite', 'single', 'double', 'lab', 'classroom', 'office', 'commercial'])
  roomType?: string;

  @ApiProperty({ description: '用途类型', required: false })
  @IsOptional()
  @IsEnum(['staff_housing', 'dormitory', 'office', 'commercial', 'other'])
  usageType?: string;

  @ApiProperty({ description: '状态', required: false })
  @IsOptional()
  @IsEnum(['available', 'occupied', 'maintenance', 'reserved'])
  status?: string;

  @ApiProperty({ description: '包含已删除', required: false, default: false })
  @IsOptional()
  withDeleted?: boolean = false;
}
