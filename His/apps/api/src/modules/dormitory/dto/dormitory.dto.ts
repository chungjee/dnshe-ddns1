import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsNumber, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateDormitoryDto {
  @ApiProperty({ description: '房间 ID' })
  @IsNumber()
  roomId: number;

  @ApiProperty({ description: '床位数量' })
  @IsNumber()
  bedCount: number;

  @ApiProperty({ description: '已占用床位', default: 0 })
  @IsOptional()
  @IsNumber()
  occupiedBeds?: number;

  @ApiProperty({ description: '性别限制', enum: ['male', 'female', 'mixed'], required: false })
  @IsOptional()
  @IsEnum(['male', 'female', 'mixed'])
  genderLimit?: string;

  @ApiProperty({ description: '年级限制', required: false })
  @IsOptional()
  @IsString()
  gradeLimit?: string;
}

export class UpdateDormitoryDto {
  @ApiProperty({ description: '房间 ID', required: false })
  @IsOptional()
  @IsNumber()
  roomId?: number;

  @ApiProperty({ description: '床位数量', required: false })
  @IsOptional()
  @IsNumber()
  bedCount?: number;

  @ApiProperty({ description: '已占用床位', required: false })
  @IsOptional()
  @IsNumber()
  occupiedBeds?: number;

  @ApiProperty({ description: '性别限制', required: false })
  @IsOptional()
  @IsEnum(['male', 'female', 'mixed'])
  genderLimit?: string;

  @ApiProperty({ description: '年级限制', required: false })
  @IsOptional()
  @IsString()
  gradeLimit?: string;
}

export class QueryDormitoryDto {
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

  @ApiProperty({ description: '关键词搜索', required: false })
  @IsOptional()
  @IsString()
  keyword?: string;
}
