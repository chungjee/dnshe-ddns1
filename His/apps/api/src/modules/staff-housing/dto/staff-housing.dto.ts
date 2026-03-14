import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsNumber, IsEnum, IsDateString } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateStaffHousingDto {
  @ApiProperty({ description: '房间 ID' })
  @IsNumber()
  roomId: number;

  @ApiProperty({ description: '教职工 ID' })
  @IsNumber()
  employeeId: number;

  @ApiProperty({ description: '住房类型', enum: ['transit', 'welfare'] })
  @IsEnum(['transit', 'welfare'])
  housingType: string;

  @ApiProperty({ description: '租金标准 (元/月)', required: false })
  @IsOptional()
  @IsNumber()
  rentStandard?: number;

  @ApiProperty({ description: '开始日期' })
  @IsDateString()
  startDate: string;

  @ApiProperty({ description: '结束日期' })
  @IsDateString()
  endDate: string;

  @ApiProperty({ description: '状态', enum: ['active', 'expired', 'terminated'], default: 'active' })
  @IsEnum(['active', 'expired', 'terminated'])
  status: string;
}

export class UpdateStaffHousingDto {
  @ApiProperty({ description: '房间 ID', required: false })
  @IsOptional()
  @IsNumber()
  roomId?: number;

  @ApiProperty({ description: '教职工 ID', required: false })
  @IsOptional()
  @IsNumber()
  employeeId?: number;

  @ApiProperty({ description: '住房类型', required: false })
  @IsOptional()
  @IsEnum(['transit', 'welfare'])
  housingType?: string;

  @ApiProperty({ description: '租金标准', required: false })
  @IsOptional()
  @IsNumber()
  rentStandard?: number;

  @ApiProperty({ description: '开始日期', required: false })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiProperty({ description: '结束日期', required: false })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiProperty({ description: '状态', required: false })
  @IsOptional()
  @IsEnum(['active', 'expired', 'terminated'])
  status?: string;
}

export class QueryStaffHousingDto {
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

  @ApiProperty({ description: '教职工 ID', required: false })
  @IsOptional()
  @IsNumber()
  employeeId?: number;

  @ApiProperty({ description: '关键词搜索', required: false })
  @IsOptional()
  @IsString()
  keyword?: string;

  @ApiProperty({ description: '状态', required: false })
  @IsOptional()
  @IsEnum(['active', 'expired', 'terminated'])
  status?: string;
}
