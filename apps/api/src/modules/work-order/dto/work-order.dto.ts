import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsEnum, IsNumber, IsDateString } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateWorkOrderDto {
  @ApiProperty({ description: '房间 ID', required: false })
  @IsOptional()
  @IsNumber()
  roomId?: number;

  @ApiProperty({ description: '标题' })
  @IsString()
  title: string;

  @ApiProperty({ description: '描述' })
  @IsString()
  description: string;

  @ApiProperty({ description: '报修人 ID' })
  @IsNumber()
  reporterId: number;

  @ApiProperty({ description: '报修人姓名' })
  @IsString()
  reporterName: string;

  @ApiProperty({ description: '报修人电话', required: false })
  @IsOptional()
  @IsString()
  reporterPhone?: string;

  @ApiProperty({ description: '优先级', enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' })
  @IsOptional()
  @IsEnum(['low', 'medium', 'high', 'urgent'])
  priority?: string;

  @ApiProperty({ description: '分类', required: false })
  @IsOptional()
  @IsString()
  category?: string;
}

export class UpdateWorkOrderDto {
  @ApiProperty({ description: '房间 ID', required: false })
  @IsOptional()
  @IsNumber()
  roomId?: number;

  @ApiProperty({ description: '标题', required: false })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiProperty({ description: '描述', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: '处理人 ID', required: false })
  @IsOptional()
  @IsNumber()
  handlerId?: number;

  @ApiProperty({ description: '状态', required: false, enum: ['pending', 'processing', 'completed', 'closed', 'cancelled'] })
  @IsOptional()
  @IsEnum(['pending', 'processing', 'completed', 'closed', 'cancelled'])
  status?: string;

  @ApiProperty({ description: '优先级', required: false, enum: ['low', 'medium', 'high', 'urgent'] })
  @IsOptional()
  @IsEnum(['low', 'medium', 'high', 'urgent'])
  priority?: string;

  @ApiProperty({ description: '解决方案', required: false })
  @IsOptional()
  @IsString()
  resolution?: string;

  @ApiProperty({ description: '评分', required: false })
  @IsOptional()
  @IsNumber()
  rating?: number;

  @ApiProperty({ description: '反馈', required: false })
  @IsOptional()
  @IsString()
  feedback?: string;
}

export class QueryWorkOrderDto {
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

  @ApiProperty({ description: '状态', required: false, enum: ['pending', 'processing', 'completed', 'closed', 'cancelled'] })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiProperty({ description: '优先级', required: false, enum: ['low', 'medium', 'high', 'urgent'] })
  @IsOptional()
  @IsString()
  priority?: string;

  @ApiProperty({ description: '关键词搜索', required: false })
  @IsOptional()
  @IsString()
  keyword?: string;
}
