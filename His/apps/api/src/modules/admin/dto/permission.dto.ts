import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsNumber, IsEnum, IsBoolean, IsArray } from 'class-validator';
import { Type } from 'class-transformer';

export class CreatePermissionDto {
  @ApiProperty({ description: '权限编码' })
  @IsString()
  code: string;

  @ApiProperty({ description: '权限名称' })
  @IsString()
  name: string;

  @ApiProperty({ description: '权限类型', enum: ['menu', 'button', 'api', 'data'] })
  @IsEnum(['menu', 'button', 'api', 'data'])
  type: string;

  @ApiProperty({ description: '父级权限 ID', required: false })
  @IsOptional()
  @IsNumber()
  parentId?: number;

  @ApiProperty({ description: '路由路径', required: false })
  @IsOptional()
  @IsString()
  path?: string;

  @ApiProperty({ description: '图标', required: false })
  @IsOptional()
  @IsString()
  icon?: string;

  @ApiProperty({ description: '排序', required: false, default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  sortOrder?: number;

  @ApiProperty({ description: '是否隐藏', required: false, default: false })
  @IsOptional()
  @IsBoolean()
  isHidden?: boolean;
}

export class UpdatePermissionDto {
  @ApiProperty({ description: '权限名称', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ description: '路由路径', required: false })
  @IsOptional()
  @IsString()
  path?: string;

  @ApiProperty({ description: '图标', required: false })
  @IsOptional()
  @IsString()
  icon?: string;

  @ApiProperty({ description: '排序', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  sortOrder?: number;

  @ApiProperty({ description: '是否隐藏', required: false })
  @IsOptional()
  @IsBoolean()
  isHidden?: boolean;
}

export class QueryPermissionDto {
  @ApiProperty({ description: '页码', required: false, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  page?: number = 1;

  @ApiProperty({ description: '每页数量', required: false, default: 100 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  limit?: number = 100;

  @ApiProperty({ description: '权限类型筛选', required: false })
  @IsOptional()
  @IsEnum(['menu', 'button', 'api', 'data'])
  type?: string;

  @ApiProperty({ description: '父级权限 ID', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  parentId?: number;
}
