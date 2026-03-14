import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsEnum, IsNumber, IsDateString } from 'class-validator';
import { Type } from 'class-transformer';

export class HousingUtilizationQueryDto {
  @ApiProperty({ description: '校区 ID', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  campusId?: number;

  @ApiProperty({ description: '楼栋 ID', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  buildingId?: number;

  @ApiProperty({ description: '使用类型', required: false, enum: ['staff_housing', 'dormitory', 'office', 'commercial', 'other'] })
  @IsOptional()
  @IsString()
  usageType?: string;
}

export class RevenueQueryDto {
  @ApiProperty({ description: '开始日期', required: false, example: '2024-01-01' })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiProperty({ description: '结束日期', required: false, example: '2024-12-31' })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiProperty({ description: '商业用房 ID', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  commercialId?: number;
}

export class MaintenanceQueryDto {
  @ApiProperty({ description: '开始日期', required: false, example: '2024-01-01' })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiProperty({ description: '结束日期', required: false, example: '2024-12-31' })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiProperty({ description: '状态过滤', required: false, enum: ['pending', 'processing', 'completed', 'closed'] })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiProperty({ description: '优先级过滤', required: false, enum: ['low', 'medium', 'high', 'urgent'] })
  @IsOptional()
  @IsString()
  priority?: string;
}

export class ContractsQueryDto {
  @ApiProperty({ description: '合同状态', required: false, enum: ['active', 'expired', 'terminated'], default: 'active' })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiProperty({ description: '到期提醒天数', required: false, example: 30 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  expiringDays?: number;
}

export class OccupancyQueryDto {
  @ApiProperty({ description: '部门 ID', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  deptId?: number;

  @ApiProperty({ description: '用户类型', required: false, enum: ['faculty', 'student', 'staff', 'admin'] })
  @IsOptional()
  @IsString()
  userType?: string;
}

export class ExportQueryDto {
  @ApiProperty({ description: '导出格式', required: false, enum: ['csv', 'excel'], default: 'csv' })
  @IsOptional()
  @IsString()
  format?: string;
}
