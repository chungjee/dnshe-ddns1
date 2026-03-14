import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsNumber, IsEnum, IsDateString, IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateAllocationDto {
  @ApiProperty({ description: '房间 ID' })
  @IsNumber()
  roomId: number;

  @ApiProperty({ description: '入住人 ID' })
  @IsNumber()
  occupantId: number;

  @ApiProperty({ description: '入住人类型', enum: ['faculty', 'student', 'staff'] })
  @IsEnum(['faculty', 'student', 'staff'])
  occupantType: string;

  @ApiProperty({ description: '开始日期' })
  @IsDateString()
  startDate: string;

  @ApiProperty({ description: '结束日期', required: false })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiProperty({ description: '分配类型', enum: ['transit', 'welfare', 'dormitory', 'office'] })
  @IsEnum(['transit', 'welfare', 'dormitory', 'office'])
  allocationType: string;
}

export class UpdateAllocationDto {
  @ApiProperty({ description: '房间 ID', required: false })
  @IsOptional()
  @IsNumber()
  roomId?: number;

  @ApiProperty({ description: '入住人 ID', required: false })
  @IsOptional()
  @IsNumber()
  occupantId?: number;

  @ApiProperty({ description: '入住人类型', required: false })
  @IsOptional()
  @IsEnum(['faculty', 'student', 'staff'])
  occupantType?: string;

  @ApiProperty({ description: '开始日期', required: false })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiProperty({ description: '结束日期', required: false })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiProperty({ description: '分配类型', required: false })
  @IsOptional()
  @IsEnum(['transit', 'welfare', 'dormitory', 'office'])
  allocationType?: string;

  @ApiProperty({ description: '状态', required: false, enum: ['active', 'expired', 'terminated'] })
  @IsOptional()
  @IsEnum(['active', 'expired', 'terminated'])
  status?: string;
}

export class QueryAllocationDto {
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

  @ApiProperty({ description: '入住人 ID', required: false })
  @IsOptional()
  @IsNumber()
  occupantId?: number;

  @ApiProperty({ description: '入住人类型', required: false })
  @IsOptional()
  @IsEnum(['faculty', 'student', 'staff'])
  occupantType?: string;

  @ApiProperty({ description: '分配类型', required: false })
  @IsOptional()
  @IsEnum(['transit', 'welfare', 'dormitory', 'office'])
  allocationType?: string;

  @ApiProperty({ description: '状态', required: false })
  @IsOptional()
  @IsEnum(['active', 'expired', 'terminated'])
  status?: string;

  @ApiProperty({ description: '关键词搜索', required: false })
  @IsOptional()
  @IsString()
  keyword?: string;
}
