import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsNumber, IsEnum, IsDateString } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateCommercialDto {
  @ApiProperty({ description: '房间 ID' })
  @IsNumber()
  roomId: number;

  @ApiProperty({ description: '租户姓名', required: false })
  @IsOptional()
  @IsString()
  tenantName?: string;

  @ApiProperty({ description: '租户联系人', required: false })
  @IsOptional()
  @IsString()
  tenantContact?: string;

  @ApiProperty({ description: '租户电话', required: false })
  @IsOptional()
  @IsString()
  tenantPhone?: string;

  @ApiProperty({ description: '经营类型', required: false })
  @IsOptional()
  @IsString()
  businessType?: string;

  @ApiProperty({ description: '租期 (月)', required: false })
  @IsOptional()
  @IsNumber()
  leaseTerm?: number;

  @ApiProperty({ description: '租金 (元)', required: false })
  @IsOptional()
  @IsNumber()
  rentAmount?: number;

  @ApiProperty({ description: '租金周期', enum: ['monthly', 'quarterly', 'yearly'], default: 'monthly' })
  @IsOptional()
  @IsEnum(['monthly', 'quarterly', 'yearly'])
  rentFrequency?: string;

  @ApiProperty({ description: '押金 (元)', required: false })
  @IsOptional()
  @IsNumber()
  depositAmount?: number;

  @ApiProperty({ description: '状态', enum: ['available', 'rented', 'maintenance'], default: 'available' })
  @IsEnum(['available', 'rented', 'maintenance'])
  status: string;

  @ApiProperty({ description: '开始日期', required: false })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiProperty({ description: '结束日期', required: false })
  @IsOptional()
  @IsDateString()
  endDate?: string;
}

export class UpdateCommercialDto {
  @ApiProperty({ description: '房间 ID', required: false })
  @IsOptional()
  @IsNumber()
  roomId?: number;

  @ApiProperty({ description: '租户姓名', required: false })
  @IsOptional()
  @IsString()
  tenantName?: string;

  @ApiProperty({ description: '租户联系人', required: false })
  @IsOptional()
  @IsString()
  tenantContact?: string;

  @ApiProperty({ description: '租户电话', required: false })
  @IsOptional()
  @IsString()
  tenantPhone?: string;

  @ApiProperty({ description: '经营类型', required: false })
  @IsOptional()
  @IsString()
  businessType?: string;

  @ApiProperty({ description: '租期 (月)', required: false })
  @IsOptional()
  @IsNumber()
  leaseTerm?: number;

  @ApiProperty({ description: '租金 (元)', required: false })
  @IsOptional()
  @IsNumber()
  rentAmount?: number;

  @ApiProperty({ description: '租金周期', required: false })
  @IsOptional()
  @IsEnum(['monthly', 'quarterly', 'yearly'])
  rentFrequency?: string;

  @ApiProperty({ description: '押金 (元)', required: false })
  @IsOptional()
  @IsNumber()
  depositAmount?: number;

  @ApiProperty({ description: '状态', required: false })
  @IsOptional()
  @IsEnum(['available', 'rented', 'maintenance'])
  status?: string;

  @ApiProperty({ description: '开始日期', required: false })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiProperty({ description: '结束日期', required: false })
  @IsOptional()
  @IsDateString()
  endDate?: string;
}

export class QueryCommercialDto {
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
  @IsNumber()
  roomId?: number;

  @ApiProperty({ description: '关键词搜索', required: false })
  @IsOptional()
  @IsString()
  keyword?: string;

  @ApiProperty({ description: '状态', required: false })
  @IsOptional()
  @IsEnum(['available', 'rented', 'maintenance'])
  status?: string;
}
