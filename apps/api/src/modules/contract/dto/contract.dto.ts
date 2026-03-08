import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsNumber,
  IsEnum,
  IsDateString,
  Min,
  MaxLength,
  Matches,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ContractStatus, RentFrequency } from '../entities/contract.entity';

export class CreateContractDto {
  @ApiProperty({ description: '房间 ID', example: 1 })
  @IsNumber()
  roomId: number;

  @ApiProperty({ description: '租客姓名', example: '张三' })
  @IsString()
  @MaxLength(100)
  tenantName: string;

  @ApiProperty({ description: '租客身份证号', example: '110101199001011234' })
  @IsString()
  @MaxLength(50)
  tenantIdCard: string;

  @ApiProperty({ description: '租客手机号', example: '13800138000' })
  @IsString()
  @Matches(/^1[3-9]\d{9}$/, { message: '手机号格式不正确' })
  tenantPhone: string;

  @ApiProperty({ description: '租金金额', example: 1500 })
  @IsNumber()
  @Min(0)
  rentAmount: number;

  @ApiProperty({
    description: '租金频率',
    enum: ['monthly', 'yearly'],
    default: 'monthly',
  })
  @IsEnum(RentFrequency)
  rentFrequency: RentFrequency;

  @ApiProperty({ description: '押金金额', example: 3000 })
  @IsNumber()
  @Min(0)
  depositAmount: number;

  @ApiProperty({ description: '开始日期', example: '2024-01-01' })
  @IsDateString()
  startDate: string;

  @ApiProperty({ description: '结束日期', example: '2025-01-01' })
  @IsDateString()
  endDate: string;

  @ApiProperty({
    description: '合同状态',
    enum: ['active', 'expired', 'terminated'],
    default: 'active',
  })
  @IsEnum(ContractStatus)
  status: ContractStatus;

  @ApiProperty({ description: '签约日期', example: '2024-01-01' })
  @IsDateString()
  signedDate: string;

  @ApiProperty({ description: '合同文件路径', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  contractFile?: string;
}

export class UpdateContractDto {
  @ApiProperty({ description: '房间 ID', required: false })
  @IsOptional()
  @IsNumber()
  roomId?: number;

  @ApiProperty({ description: '租客姓名', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  tenantName?: string;

  @ApiProperty({ description: '租客身份证号', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  tenantIdCard?: string;

  @ApiProperty({ description: '租客手机号', required: false })
  @IsOptional()
  @IsString()
  @Matches(/^1[3-9]\d{9}$/, { message: '手机号格式不正确' })
  tenantPhone?: string;

  @ApiProperty({ description: '租金金额', required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  rentAmount?: number;

  @ApiProperty({
    description: '租金频率',
    required: false,
    enum: ['monthly', 'yearly'],
  })
  @IsOptional()
  @IsEnum(RentFrequency)
  rentFrequency?: RentFrequency;

  @ApiProperty({ description: '押金金额', required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  depositAmount?: number;

  @ApiProperty({ description: '开始日期', required: false })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiProperty({ description: '结束日期', required: false })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiProperty({
    description: '合同状态',
    required: false,
    enum: ['active', 'expired', 'terminated'],
  })
  @IsOptional()
  @IsEnum(ContractStatus)
  status?: ContractStatus;

  @ApiProperty({ description: '签约日期', required: false })
  @IsOptional()
  @IsDateString()
  signedDate?: string;

  @ApiProperty({ description: '合同文件路径', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  contractFile?: string;
}

export class QueryContractDto {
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

  @ApiProperty({ description: '租客姓名关键词', required: false })
  @IsOptional()
  @IsString()
  tenantName?: string;

  @ApiProperty({ description: '租客手机号', required: false })
  @IsOptional()
  @IsString()
  tenantPhone?: string;

  @ApiProperty({ description: '合同状态', required: false })
  @IsOptional()
  @IsEnum(ContractStatus)
  status?: ContractStatus;

  @ApiProperty({ description: '包含已删除', required: false, default: false })
  @IsOptional()
  withDeleted?: boolean = false;
}
