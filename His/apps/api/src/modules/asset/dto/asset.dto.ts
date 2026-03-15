import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsNumber, IsEnum, IsDateString } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateAssetDto {
  @ApiProperty({ description: '房间 ID' })
  @IsNumber()
  roomId: number;

  @ApiProperty({ description: '资产编码' })
  @IsString()
  assetCode: string;

  @ApiProperty({ description: '资产名称' })
  @IsString()
  assetName: string;

  @ApiProperty({ description: '分类', enum: ['furniture', 'appliance', 'equipment', 'other'] })
  @IsEnum(['furniture', 'appliance', 'equipment', 'other'])
  category: string;

  @ApiProperty({ description: '规格型号', required: false })
  @IsOptional()
  @IsString()
  specification?: string;

  @ApiProperty({ description: '购买日期', required: false })
  @IsOptional()
  @IsDateString()
  purchaseDate?: string;

  @ApiProperty({ description: '价值', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  value?: number;

  @ApiProperty({ description: '折旧年限', required: false, default: 5 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  depreciationYears?: number;

  @ApiProperty({ description: '责任人 ID', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  responsiblePersonId?: number;

  @ApiProperty({ description: '位置描述', required: false })
  @IsOptional()
  @IsString()
  locationDescription?: string;
}

export class UpdateAssetDto {
  @ApiProperty({ description: '房间 ID', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  roomId?: number;

  @ApiProperty({ description: '资产名称', required: false })
  @IsOptional()
  @IsString()
  assetName?: string;

  @ApiProperty({ description: '规格型号', required: false })
  @IsOptional()
  @IsString()
  specification?: string;

  @ApiProperty({ description: '状态', required: false })
  @IsOptional()
  @IsEnum(['normal', 'damaged', 'maintaining', 'scrap'])
  status?: string;

  @ApiProperty({ description: '责任人 ID', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  responsiblePersonId?: number;

  @ApiProperty({ description: '位置描述', required: false })
  @IsOptional()
  @IsString()
  locationDescription?: string;

  @ApiProperty({ description: '最后维护日期', required: false })
  @IsOptional()
  @IsDateString()
  lastMaintenanceDate?: string;
}

export class QueryAssetDto {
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

  @ApiProperty({ description: '房间 ID', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  roomId?: number;

  @ApiProperty({ description: '分类', required: false })
  @IsOptional()
  @IsEnum(['furniture', 'appliance', 'equipment', 'other'])
  category?: string;

  @ApiProperty({ description: '状态', required: false })
  @IsOptional()
  @IsEnum(['normal', 'damaged', 'maintaining', 'scrap'])
  status?: string;

  @ApiProperty({ description: '关键词搜索', required: false })
  @IsOptional()
  @IsString()
  keyword?: string;
}
