# Contract Module Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 创建完整的合同管理 (contract) 后端模块，包括 CRUD 操作、DTO 验证、分页过滤、软删除、关联查询和 Swagger 文档

**Architecture:** 遵循现有 room 模块的代码结构和命名约定，使用 TypeORM 进行数据库操作，NestJS 作为框架，包含 entity、service、controller、module 和 dto 层

**Tech Stack:** NestJS, TypeORM, MySQL, class-validator, Swagger

---

## Task 1: 创建 Contract Entity

**Files:**
- Create: `apps/api/src/modules/contract/entities/contract.entity.ts`

**Step 1: 创建 contract.entity.ts**

```typescript
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Room } from '../../room/entities/room.entity';

export enum ContractStatus {
  ACTIVE = 'active',
  EXPIRED = 'expired',
  TERMINATED = 'terminated',
}

export enum RentFrequency {
  MONTHLY = 'monthly',
  YEARLY = 'yearly',
}

@Entity('contracts')
export class Contract {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'room_id' })
  @Index()
  roomId: number;

  @Column({ name: 'tenant_name', length: 100 })
  tenantName: string;

  @Column({ name: 'tenant_id_card', length: 50 })
  @Index()
  tenantIdCard: string;

  @Column({ name: 'tenant_phone', length: 20 })
  tenantPhone: string;

  @Column({ name: 'rent_amount', type: 'decimal', precision: 10, scale: 2 })
  rentAmount: number;

  @Column({
    name: 'rent_frequency',
    enum: RentFrequency,
    default: RentFrequency.MONTHLY,
  })
  rentFrequency: RentFrequency;

  @Column({ name: 'deposit_amount', type: 'decimal', precision: 10, scale: 2 })
  depositAmount: number;

  @Column({ name: 'start_date', type: 'date' })
  startDate: Date;

  @Column({ name: 'end_date', type: 'date' })
  endDate: Date;

  @Column({
    enum: ContractStatus,
    default: ContractStatus.ACTIVE,
  })
  @Index()
  status: ContractStatus;

  @Column({ name: 'signed_date', type: 'date' })
  signedDate: Date;

  @Column({ name: 'contract_file', length: 500, nullable: true })
  contractFile: string;

  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamp', nullable: true })
  deletedAt: Date;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;

  @ManyToOne(() => Room)
  @JoinColumn({ name: 'room_id' })
  room: Room;
}
```

**Step 2: 提交**

```bash
git add apps/api/src/modules/contract/entities/contract.entity.ts
git commit -m "feat(contract): add Contract entity with soft delete support"
```

---

## Task 2: 创建 Contract DTOs

**Files:**
- Create: `apps/api/src/modules/contract/dto/contract.dto.ts`

**Step 1: 创建 contract.dto.ts**

```typescript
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
```

**Step 2: 提交**

```bash
git add apps/api/src/modules/contract/dto/contract.dto.ts
git commit -m "feat(contract): add Contract DTOs with validation"
```

---

## Task 3: 创建 Contract Service

**Files:**
- Create: `apps/api/src/modules/contract/contract.service.ts`

**Step 1: 创建 contract.service.ts**

```typescript
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Contract } from './entities/contract.entity';
import { CreateContractDto, UpdateContractDto, QueryContractDto } from './dto/contract.dto';

@Injectable()
export class ContractService {
  constructor(
    @InjectRepository(Contract)
    private contractRepository: Repository<Contract>,
  ) {}

  async findAll(query: QueryContractDto) {
    const { page = 1, limit = 10, roomId, tenantName, tenantPhone, status, withDeleted = false } = query;
    const queryBuilder = this.contractRepository.createQueryBuilder('contract');

    if (withDeleted) {
      queryBuilder.withDeleted();
    }

    queryBuilder.leftJoinAndSelect('contract.room', 'room');

    if (roomId) {
      queryBuilder.andWhere('contract.roomId = :roomId', { roomId });
    }

    if (tenantName) {
      queryBuilder.andWhere('contract.tenantName LIKE :tenantName', { tenantName: `%${tenantName}%` });
    }

    if (tenantPhone) {
      queryBuilder.andWhere('contract.tenantPhone = :tenantPhone', { tenantPhone });
    }

    if (status) {
      queryBuilder.andWhere('contract.status = :status', { status });
    }

    const [data, total] = await queryBuilder
      .orderBy('contract.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: number, withDeleted = false) {
    const queryBuilder = this.contractRepository.createQueryBuilder('contract');
    if (withDeleted) {
      queryBuilder.withDeleted();
    }
    const contract = await queryBuilder
      .leftJoinAndSelect('contract.room', 'room')
      .where('contract.id = :id', { id })
      .getOne();

    if (!contract) {
      throw new NotFoundException(`合同 ${id} 不存在`);
    }
    return contract;
  }

  async create(dto: CreateContractDto) {
    const contract = this.contractRepository.create(dto);
    return this.contractRepository.save(contract);
  }

  async update(id: number, dto: UpdateContractDto) {
    const contract = await this.findOne(id);
    Object.assign(contract, dto);
    return this.contractRepository.save(contract);
  }

  async remove(id: number) {
    const contract = await this.findOne(id);
    return this.contractRepository.softRemove(contract);
  }

  async restore(id: number) {
    const contract = await this.findOne(id, true);
    return this.contractRepository.recover(contract);
  }

  async findByRoom(roomId: number) {
    return this.contractRepository.find({
      where: { roomId },
      order: { createdAt: 'DESC' },
      relations: ['room'],
    });
  }
}
```

**Step 2: 提交**

```bash
git add apps/api/src/modules/contract/contract.service.ts
git commit -m "feat(contract): add ContractService with CRUD operations"
```

---

## Task 4: 创建 Contract Controller

**Files:**
- Create: `apps/api/src/modules/contract/contract.controller.ts`

**Step 1: 创建 contract.controller.ts**

```typescript
import { Controller, Get, Post, Body, Param, Put, Delete, Query, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ContractService } from './contract.service';
import { CreateContractDto, UpdateContractDto, QueryContractDto } from './dto/contract.dto';

@ApiTags('contracts')
@Controller('contracts')
export class ContractController {
  constructor(private contractService: ContractService) {}

  @Get()
  @ApiOperation({ summary: '获取合同列表' })
  async findAll(@Query() query: QueryContractDto) {
    return this.contractService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取合同详情' })
  async findOne(@Param('id', ParseIntPipe) id: number, @Query('withDeleted') withDeleted: boolean = false) {
    return this.contractService.findOne(id, withDeleted);
  }

  @Post()
  @ApiOperation({ summary: '创建合同' })
  async create(@Body() dto: CreateContractDto) {
    return this.contractService.create(dto);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新合同' })
  async update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateContractDto) {
    return this.contractService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除合同（软删除）' })
  async remove(@Param('id', ParseIntPipe) id: number) {
    return this.contractService.remove(id);
  }

  @Post(':id/restore')
  @ApiOperation({ summary: '恢复已删除的合同' })
  async restore(@Param('id', ParseIntPipe) id: number) {
    return this.contractService.restore(id);
  }

  @Get('room/:roomId')
  @ApiOperation({ summary: '根据房间获取合同列表' })
  async findByRoom(@Param('roomId', ParseIntPipe) roomId: number) {
    return this.contractService.findByRoom(roomId);
  }
}
```

**Step 2: 提交**

```bash
git add apps/api/src/modules/contract/contract.controller.ts
git commit -m "feat(contract): add ContractController with Swagger docs"
```

---

## Task 5: 创建 Contract Module

**Files:**
- Create: `apps/api/src/modules/contract/contract.module.ts`

**Step 1: 创建 contract.module.ts**

```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ContractService } from './contract.service';
import { ContractController } from './contract.controller';
import { Contract } from './entities/contract.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Contract])],
  controllers: [ContractController],
  providers: [ContractService],
  exports: [ContractService],
})
export class ContractModule {}
```

**Step 2: 提交**

```bash
git add apps/api/src/modules/contract/contract.module.ts
git commit -m "feat(contract): add ContractModule"
```

---

## Task 6: 注册 Contract Module 到 AppModule

**Files:**
- Modify: `apps/api/src/app.module.ts`

**Step 1: 修改 app.module.ts**

在 imports 数组中添加 `ContractModule`：

```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RedisModule } from '@nestjs-modules/ioredis';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthModule } from './modules/auth/auth.module';
import { UserModule } from './modules/user/user.module';
import { CampusModule } from './modules/campus/campus.module';
import { BuildingModule } from './modules/building/building.module';
import { FloorModule } from './modules/floor/floor.module';
import { RoomModule } from './modules/room/room.module';
import { OfficeModule } from './modules/office/office.module';
import { ContractModule } from './modules/contract/contract.module';

@Module({
  imports: [
    // 配置模块
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // 数据库
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'mysql',
        host: configService.get('MYSQL_HOST', 'localhost'),
        port: configService.get<number>('MYSQL_PORT', 3306),
        username: configService.get('MYSQL_USER', 'his2026'),
        password: configService.get('MYSQL_PASSWORD', 'his2026_pass'),
        database: configService.get('MYSQL_DATABASE', 'his2026'),
        entities: [__dirname + '/modules/**/entities/*.entity{.ts,.js}'],
        synchronize: configService.get('NODE_ENV') === 'development',
        charset: 'utf8mb4',
        logging: configService.get('NODE_ENV') === 'development',
      }),
      inject: [ConfigService],
    }),

    // Redis
    RedisModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        host: configService.get('REDIS_HOST', 'localhost'),
        port: configService.get<number>('REDIS_PORT', 6379),
        password: configService.get('REDIS_PASSWORD'),
        db: 0,
      }),
      inject: [ConfigService],
    }),

    // 业务模块
    AuthModule,
    UserModule,
    CampusModule,
    BuildingModule,
    FloorModule,
    RoomModule,
    OfficeModule,
    ContractModule,
  ],
})
export class AppModule {}
```

**Step 2: 提交**

```bash
git add apps/api/src/app.module.ts
git commit -m "feat: register ContractModule in AppModule"
```

---

## 验证步骤

**Step 1: 编译检查**

```bash
cd apps/api && pnpm build
```

预期：编译成功，无错误

**Step 2: 启动开发服务器**

```bash
cd apps/api && pnpm start:dev
```

预期：服务启动成功

**Step 3: 访问 Swagger 文档**

打开浏览器访问：http://localhost:3000/api/docs

预期：看到 contracts 相关的 API 文档
