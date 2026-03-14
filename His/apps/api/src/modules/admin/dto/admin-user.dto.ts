import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsNumber, IsEnum, IsBoolean, IsArray } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateAdminUserDto {
  @ApiProperty({ description: '用户 ID' })
  @IsNumber()
  userId: number;

  @ApiProperty({ description: '是否超级管理员', default: false })
  @IsBoolean()
  isSuperAdmin?: boolean;

  @ApiProperty({ description: '数据范围', enum: ['all', 'campus', 'building', 'self'] })
  @IsEnum(['all', 'campus', 'building', 'self'])
  dataScope?: string;

  @ApiProperty({ description: '可访问校区 ID 列表', required: false })
  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  campusIds?: number[];

  @ApiProperty({ description: '可访问楼栋 ID 列表', required: false })
  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  buildingIds?: number[];
}

export class UpdateAdminUserDto {
  @ApiProperty({ description: '是否超级管理员', required: false })
  @IsOptional()
  @IsBoolean()
  isSuperAdmin?: boolean;

  @ApiProperty({ description: '数据范围', required: false })
  @IsOptional()
  @IsEnum(['all', 'campus', 'building', 'self'])
  dataScope?: string;

  @ApiProperty({ description: '可访问校区 ID 列表', required: false })
  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  campusIds?: number[];

  @ApiProperty({ description: '可访问楼栋 ID 列表', required: false })
  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  buildingIds?: number[];
}

export class QueryAdminUserDto {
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

  @ApiProperty({ description: '搜索关键词', required: false })
  @IsOptional()
  @IsString()
  keyword?: string;

  @ApiProperty({ description: '数据范围筛选', required: false })
  @IsOptional()
  @IsEnum(['all', 'campus', 'building', 'self'])
  dataScope?: string;
}
