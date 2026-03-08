import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsNumber, IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateOfficeDto {
  @ApiProperty({ description: '房间 ID' })
  @IsNumber()
  roomId: number;

  @ApiProperty({ description: '部门 ID', required: false })
  @IsOptional()
  @IsNumber()
  departmentId?: number;

  @ApiProperty({ description: '使用用途', required: false })
  @IsOptional()
  @IsString()
  usagePurpose?: string;

  @ApiProperty({ description: '面积已核实', default: false })
  @IsOptional()
  @IsBoolean()
  areaVerified?: boolean = false;
}

export class UpdateOfficeDto {
  @ApiProperty({ description: '房间 ID', required: false })
  @IsOptional()
  @IsNumber()
  roomId?: number;

  @ApiProperty({ description: '部门 ID', required: false })
  @IsOptional()
  @IsNumber()
  departmentId?: number;

  @ApiProperty({ description: '使用用途', required: false })
  @IsOptional()
  @IsString()
  usagePurpose?: string;

  @ApiProperty({ description: '面积已核实', required: false })
  @IsOptional()
  @IsBoolean()
  areaVerified?: boolean;
}

export class QueryOfficeDto {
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

  @ApiProperty({ description: '部门 ID', required: false })
  @IsOptional()
  @IsNumber()
  departmentId?: number;

  @ApiProperty({ description: '面积已核实', required: false })
  @IsOptional()
  @IsBoolean()
  areaVerified?: boolean;

  @ApiProperty({ description: '包含已删除', required: false, default: false })
  @IsOptional()
  withDeleted?: boolean = false;
}
