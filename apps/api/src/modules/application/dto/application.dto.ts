import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsNumber, IsEnum, IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateApplicationDto {
  @ApiProperty({ description: '申请人 ID' })
  @IsNumber()
  applicantId: number;

  @ApiProperty({ description: '申请人类型', enum: ['faculty', 'student'] })
  @IsEnum(['faculty', 'student'])
  applicantType: string;

  @ApiProperty({ description: '期望房间类型' })
  @IsString()
  roomTypeWanted: string;

  @ApiProperty({ description: '申请原因' })
  @IsString()
  reason: string;

  @ApiProperty({ description: '申请的房间 ID', required: false })
  @IsOptional()
  @IsNumber()
  appliedRoomId?: number;
}

export class UpdateApplicationDto {
  @ApiProperty({ description: '申请人类型', required: false })
  @IsOptional()
  @IsEnum(['faculty', 'student'])
  applicantType?: string;

  @ApiProperty({ description: '期望房间类型', required: false })
  @IsOptional()
  @IsString()
  roomTypeWanted?: string;

  @ApiProperty({ description: '申请原因', required: false })
  @IsOptional()
  @IsString()
  reason?: string;

  @ApiProperty({ description: '状态', required: false, enum: ['pending', 'approved', 'rejected'] })
  @IsOptional()
  @IsEnum(['pending', 'approved', 'rejected'])
  status?: string;

  @ApiProperty({ description: '申请的房间 ID', required: false })
  @IsOptional()
  @IsNumber()
  appliedRoomId?: number;
}

export class ReviewApplicationDto {
  @ApiProperty({ description: '审核结果', enum: ['approved', 'rejected'] })
  @IsEnum(['approved', 'rejected'])
  status: string;

  @ApiProperty({ description: '审核人 ID' })
  @IsNumber()
  reviewedBy: number;

  @ApiProperty({ description: '分配的房間 ID', required: false })
  @IsOptional()
  @IsNumber()
  appliedRoomId?: number;
}

export class QueryApplicationDto {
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

  @ApiProperty({ description: '申请人 ID', required: false })
  @IsOptional()
  @IsNumber()
  applicantId?: number;

  @ApiProperty({ description: '申请人类型', required: false })
  @IsOptional()
  @IsEnum(['faculty', 'student'])
  applicantType?: string;

  @ApiProperty({ description: '状态', required: false })
  @IsOptional()
  @IsEnum(['pending', 'approved', 'rejected'])
  status?: string;

  @ApiProperty({ description: '关键词搜索', required: false })
  @IsOptional()
  @IsString()
  keyword?: string;

  @ApiProperty({ description: '包含已删除', required: false, default: false })
  @IsOptional()
  @IsBoolean()
  withDeleted?: boolean = false;
}
