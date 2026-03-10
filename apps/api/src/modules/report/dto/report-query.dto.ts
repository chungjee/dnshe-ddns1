import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsOptional, IsEnum, IsDateString } from 'class-validator';

export enum GroupBy {
  DATE = 'date',
  MONTH = 'month',
  YEAR = 'year',
  CAMPUS = 'campus',
  BUILDING_TYPE = 'building_type',
}

export class ReportQueryDto {
  @ApiPropertyOptional({ description: '开始日期', example: '2026-01-01' })
  @IsOptional()
  @IsDateString()
  start_date?: string;

  @ApiPropertyOptional({ description: '结束日期', example: '2026-12-31' })
  @IsOptional()
  @IsDateString()
  end_date?: string;

  @ApiPropertyOptional({ 
    description: '分组方式',
    enum: GroupBy,
    example: 'month'
  })
  @IsOptional()
  @IsEnum(GroupBy)
  group_by?: GroupBy;

  @ApiPropertyOptional({ description: '校区ID', example: 1 })
  @IsOptional()
  @Type(() => Number)
  campus_id?: number;

  @ApiPropertyOptional({ description: '楼栋类型', example: 'dormitory' })
  @IsOptional()
  building_type?: string;
}

export class WorkOrderReportQueryDto extends ReportQueryDto {
  @ApiPropertyOptional({ description: '工单状态', example: 'completed' })
  @IsOptional()
  status?: string;

  @ApiPropertyOptional({ description: '优先级', example: 'high' })
  @IsOptional()
  priority?: string;
}

export class ContractReportQueryDto extends ReportQueryDto {
  @ApiPropertyOptional({ description: '合同状态', example: 'active' })
  @IsOptional()
  status?: string;
}

export class PersonnelReportQueryDto extends ReportQueryDto {
  @ApiPropertyOptional({ description: '用户类型', example: 'faculty' })
  @IsOptional()
  user_type?: string;

  @ApiPropertyOptional({ description: '部门ID', example: 1 })
  @IsOptional()
  @Type(() => Number)
  department_id?: number;
}