import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsNumber, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateOperationLogDto {
  @ApiProperty({ description: '用户 ID' })
  @IsNumber()
  userId: number;

  @ApiProperty({ description: '用户名' })
  @IsString()
  username: string;

  @ApiProperty({ description: '操作类型', enum: ['CREATE', 'UPDATE', 'DELETE', 'VIEW', 'EXPORT'] })
  @IsEnum(['CREATE', 'UPDATE', 'DELETE', 'VIEW', 'EXPORT'])
  action: string;

  @ApiProperty({ description: '资源类型' })
  @IsString()
  resource: string;

  @ApiProperty({ description: '资源 ID', required: false })
  @IsOptional()
  @IsNumber()
  resourceId?: number;

  @ApiProperty({ description: 'HTTP 方法' })
  @IsString()
  method: string;

  @ApiProperty({ description: '请求 URL' })
  @IsString()
  url: string;

  @ApiProperty({ description: 'IP 地址', required: false })
  @IsOptional()
  @IsString()
  ipAddress?: string;

  @ApiProperty({ description: '状态码', required: false })
  @IsOptional()
  @IsNumber()
  statusCode?: number;

  @ApiProperty({ description: '执行时间 (ms)', required: false })
  @IsOptional()
  @IsNumber()
  duration?: number;

  @ApiProperty({ description: '错误信息', required: false })
  @IsOptional()
  @IsString()
  errorMessage?: string;

  @ApiProperty({ description: '请求体', required: false })
  @IsOptional()
  @IsString()
  requestBody?: string;
}

export class QueryOperationLogDto {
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

  @ApiProperty({ description: '用户 ID', required: false })
  @IsOptional()
  @IsNumber()
  userId?: number;

  @ApiProperty({ description: '资源类型', required: false })
  @IsOptional()
  @IsString()
  resource?: string;

  @ApiProperty({ description: '操作类型', required: false })
  @IsOptional()
  @IsEnum(['CREATE', 'UPDATE', 'DELETE', 'VIEW', 'EXPORT'])
  action?: string;

  @ApiProperty({ description: '开始日期', required: false })
  @IsOptional()
  @IsString()
  startDate?: string;

  @ApiProperty({ description: '结束日期', required: false })
  @IsOptional()
  @IsString()
  endDate?: string;
}
