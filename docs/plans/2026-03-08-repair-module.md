# Repair Module Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 开发报修管理后端模块，包括 RepairOrder 和 RepairImage 两个实体，提供完整的 CRUD 操作、图片上传、分页过滤和 Swagger 文档。

**Architecture:** 遵循现有模块结构（参考 room 模块），创建 entities、dto、service、controller、module 文件，使用 TypeORM 关联查询 room 和 user 表。

**Tech Stack:** NestJS, TypeORM, MySQL, class-validator, @nestjs/swagger, multer

---

## Task 1: 创建 RepairOrder 实体

**Files:**
- Create: `apps/api/src/modules/repair/entities/repair-order.entity.ts`

**Step 1: 创建实体文件**

参考 `room.entity.ts` 和 `user.entity.ts`，创建包含所有字段的实体：

```typescript
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Index, OneToMany } from 'typeorm';
import { Room } from '../../room/entities/room.entity';
import { User } from '../../user/entities/user.entity';
import { RepairImage } from './repair-image.entity';

@Entity('repair_orders')
export class RepairOrder {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'room_id' })
  @Index()
  roomId: number;

  @Column({ name: 'reporter_id' })
  @Index()
  reporterId: number;

  @Column({ length: 200 })
  title: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'json', nullable: true })
  images: string[];

  @Column({ enum: ['pending', 'processing', 'completed', 'closed'], default: 'pending' })
  @Index()
  status: string;

  @Column({ name: 'assigned_to', nullable: true })
  @Index()
  assignedTo: number | null;

  @Column({ enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' })
  @Index()
  priority: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @Column({ name: 'processed_at', type: 'timestamp', nullable: true })
  processedAt: Date | null;

  @Column({ name: 'completed_at', type: 'timestamp', nullable: true })
  completedAt: Date | null;

  @ManyToOne(() => Room)
  @JoinColumn({ name: 'room_id' })
  room: Room;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'reporter_id' })
  reporter: User;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'assigned_to' })
  assignee: User;

  @OneToMany(() => RepairImage, (image) => image.repairOrder)
  images_relation: RepairImage[];
}
```

**Step 2: 验证语法**

Run: `cd apps/api && npx tsc --noEmit`
Expected: 无错误

**Step 3: 提交**

```bash
git add apps/api/src/modules/repair/entities/repair-order.entity.ts
git commit -m "feat(repair): create RepairOrder entity"
```

---

## Task 2: 创建 RepairImage 实体

**Files:**
- Create: `apps/api/src/modules/repair/entities/repair-image.entity.ts`

**Step 1: 创建实体文件**

```typescript
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { RepairOrder } from './repair-order.entity';

@Entity('repair_images')
export class RepairImage {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'repair_order_id' })
  @Index()
  repairOrderId: number;

  @Column({ name: 'image_path', length: 500 })
  imagePath: string;

  @Column({ name: 'thumbnail_path', length: 500, nullable: true })
  thumbnailPath: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @ManyToOne(() => RepairOrder, (order) => order.images_relation)
  @JoinColumn({ name: 'repair_order_id' })
  repairOrder: RepairOrder;
}
```

**Step 2: 验证语法**

Run: `cd apps/api && npx tsc --noEmit`
Expected: 无错误

**Step 3: 提交**

```bash
git add apps/api/src/modules/repair/entities/repair-image.entity.ts
git commit -m "feat(repair): create RepairImage entity"
```

---

## Task 3: 创建 DTO 文件

**Files:**
- Create: `apps/api/src/modules/repair/dto/repair-order.dto.ts`

**Step 1: 创建 DTO 文件**

参考 `room.dto.ts` 结构：

```typescript
import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsNumber, IsEnum, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateRepairOrderDto {
  @ApiProperty({ description: '房间 ID', example: 1 })
  @IsNumber()
  roomId: number;

  @ApiProperty({ description: '报修标题', example: '空调不制冷' })
  @IsString()
  title: string;

  @ApiProperty({ description: '报修描述', example: '空调开启后不制冷，需要维修' })
  @IsString()
  description: string;

  @ApiProperty({ description: '图片路径数组', required: false, type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];

  @ApiProperty({ description: '优先级', enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' })
  @IsOptional()
  @IsEnum(['low', 'medium', 'high', 'urgent'])
  priority?: string;
}

export class UpdateRepairOrderDto {
  @ApiProperty({ description: '房间 ID', required: false })
  @IsOptional()
  @IsNumber()
  roomId?: number;

  @ApiProperty({ description: '报修标题', required: false })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiProperty({ description: '报修描述', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: '状态', required: false, enum: ['pending', 'processing', 'completed', 'closed'] })
  @IsOptional()
  @IsEnum(['pending', 'processing', 'completed', 'closed'])
  status?: string;

  @ApiProperty({ description: '指派人 ID', required: false })
  @IsOptional()
  @IsNumber()
  assignedTo?: number;

  @ApiProperty({ description: '优先级', required: false, enum: ['low', 'medium', 'high', 'urgent'] })
  @IsOptional()
  @IsEnum(['low', 'medium', 'high', 'urgent'])
  priority?: string;

  @ApiProperty({ description: '处理时间', required: false })
  @IsOptional()
  processedAt?: Date;

  @ApiProperty({ description: '完成时间', required: false })
  @IsOptional()
  completedAt?: Date;
}

export class AssignRepairOrderDto {
  @ApiProperty({ description: '指派人 ID' })
  @IsNumber()
  assignedTo: number;
}

export class QueryRepairOrderDto {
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

  @ApiProperty({ description: '状态过滤', required: false })
  @IsOptional()
  @IsEnum(['pending', 'processing', 'completed', 'closed'])
  status?: string;

  @ApiProperty({ description: '优先级过滤', required: false })
  @IsOptional()
  @IsEnum(['low', 'medium', 'high', 'urgent'])
  priority?: string;

  @ApiProperty({ description: '房间 ID 过滤', required: false })
  @IsOptional()
  @IsNumber()
  roomId?: number;

  @ApiProperty({ description: '报修人 ID 过滤', required: false })
  @IsOptional()
  @IsNumber()
  reporterId?: number;

  @ApiProperty({ description: '关键词搜索', required: false })
  @IsOptional()
  @IsString()
  keyword?: string;
}
```

**Step 2: 提交**

```bash
git add apps/api/src/modules/repair/dto/repair-order.dto.ts
git commit -m "feat(repair): create DTOs for RepairOrder"
```

---

## Task 4: 创建 RepairOrder Service

**Files:**
- Create: `apps/api/src/modules/repair/repair-order.service.ts`

**Step 1: 创建 Service 文件**

参考 `room.service.ts`：

```typescript
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RepairOrder } from './entities/repair-order.entity';
import { CreateRepairOrderDto, UpdateRepairOrderDto, QueryRepairOrderDto } from './dto/repair-order.dto';

@Injectable()
export class RepairOrderService {
  constructor(
    @InjectRepository(RepairOrder)
    private repairOrderRepository: Repository<RepairOrder>,
  ) {}

  async findAll(query: QueryRepairOrderDto) {
    const { page = 1, limit = 10, status, priority, roomId, reporterId, keyword } = query;
    const queryBuilder = this.repairOrderRepository.createQueryBuilder('order')
      .leftJoinAndSelect('order.room', 'room')
      .leftJoinAndSelect('order.reporter', 'reporter')
      .leftJoinAndSelect('order.assignee', 'assignee');

    if (status) {
      queryBuilder.andWhere('order.status = :status', { status });
    }

    if (priority) {
      queryBuilder.andWhere('order.priority = :priority', { priority });
    }

    if (roomId) {
      queryBuilder.andWhere('order.roomId = :roomId', { roomId });
    }

    if (reporterId) {
      queryBuilder.andWhere('order.reporterId = :reporterId', { reporterId });
    }

    if (keyword) {
      queryBuilder.andWhere(
        '(order.title LIKE :keyword OR order.description LIKE :keyword)',
        { keyword: `%${keyword}%` },
      );
    }

    const [data, total] = await queryBuilder
      .orderBy('order.createdAt', 'DESC')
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

  async findOne(id: number) {
    const order = await this.repairOrderRepository.createQueryBuilder('order')
      .leftJoinAndSelect('order.room', 'room')
      .leftJoinAndSelect('order.reporter', 'reporter')
      .leftJoinAndSelect('order.assignee', 'assignee')
      .leftJoinAndSelect('order.images_relation', 'images')
      .where('order.id = :id', { id })
      .getOne();
    
    if (!order) {
      throw new NotFoundException(`报修单 ${id} 不存在`);
    }
    return order;
  }

  async create(dto: CreateRepairOrderDto) {
    const order = this.repairOrderRepository.create(dto);
    return this.repairOrderRepository.save(order);
  }

  async update(id: number, dto: UpdateRepairOrderDto) {
    const order = await this.findOne(id);
    Object.assign(order, dto);
    return this.repairOrderRepository.save(order);
  }

  async remove(id: number) {
    const order = await this.findOne(id);
    return this.repairOrderRepository.remove(order);
  }

  async assign(id: number, assignedTo: number) {
    const order = await this.findOne(id);
    order.assignedTo = assignedTo;
    order.status = 'processing';
    return this.repairOrderRepository.save(order);
  }

  async complete(id: number) {
    const order = await this.findOne(id);
    order.status = 'completed';
    order.completedAt = new Date();
    return this.repairOrderRepository.save(order);
  }

  async close(id: number) {
    const order = await this.findOne(id);
    order.status = 'closed';
    return this.repairOrderRepository.save(order);
  }
}
```

**Step 2: 提交**

```bash
git add apps/api/src/modules/repair/repair-order.service.ts
git commit -m "feat(repair): create RepairOrder service with CRUD operations"
```

---

## Task 5: 创建 RepairOrder Controller

**Files:**
- Create: `apps/api/src/modules/repair/repair-order.controller.ts`

**Step 1: 创建 Controller 文件**

参考 `room.controller.ts`：

```typescript
import { Controller, Get, Post, Body, Param, Put, Delete, Query, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RepairOrderService } from './repair-order.service';
import { CreateRepairOrderDto, UpdateRepairOrderDto, QueryRepairOrderDto, AssignRepairOrderDto } from './dto/repair-order.dto';

@ApiTags('repair-orders')
@Controller('repair-orders')
export class RepairOrderController {
  constructor(private repairOrderService: RepairOrderService) {}

  @Get()
  @ApiOperation({ summary: '获取报修单列表' })
  async findAll(@Query() query: QueryRepairOrderDto) {
    return this.repairOrderService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取报修单详情' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.repairOrderService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: '创建报修单' })
  async create(@Body() dto: CreateRepairOrderDto) {
    return this.repairOrderService.create(dto);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新报修单' })
  async update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateRepairOrderDto) {
    return this.repairOrderService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除报修单' })
  async remove(@Param('id', ParseIntPipe) id: number) {
    return this.repairOrderService.remove(id);
  }

  @Post(':id/assign')
  @ApiOperation({ summary: '指派报修单' })
  async assign(@Param('id', ParseIntPipe) id: number, @Body() dto: AssignRepairOrderDto) {
    return this.repairOrderService.assign(id, dto.assignedTo);
  }

  @Post(':id/complete')
  @ApiOperation({ summary: '完成报修单' })
  async complete(@Param('id', ParseIntPipe) id: number) {
    return this.repairOrderService.complete(id);
  }

  @Post(':id/close')
  @ApiOperation({ summary: '关闭报修单' })
  async close(@Param('id', ParseIntPipe) id: number) {
    return this.repairOrderService.close(id);
  }
}
```

**Step 2: 提交**

```bash
git add apps/api/src/modules/repair/repair-order.controller.ts
git commit -m "feat(repair): create RepairOrder controller with Swagger docs"
```

---

## Task 6: 更新 Repair 模块

**Files:**
- Modify: `apps/api/src/modules/repair/repair.module.ts`

**Step 1: 创建模块文件**

```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RepairOrder } from './entities/repair-order.entity';
import { RepairImage } from './entities/repair-image.entity';
import { RepairOrderService } from './repair-order.service';
import { RepairOrderController } from './repair-order.controller';

@Module({
  imports: [TypeOrmModule.forFeature([RepairOrder, RepairImage])],
  controllers: [RepairOrderController],
  providers: [RepairOrderService],
  exports: [RepairOrderService],
})
export class RepairModule {}
```

**Step 2: 在 app.module.ts 中导入模块**

```typescript
import { RepairModule } from './modules/repair/repair.module';

// 在 imports 数组中添加 RepairModule
```

**Step 3: 提交**

```bash
git add apps/api/src/modules/repair/repair.module.ts apps/api/src/app.module.ts
git commit -m "feat(repair): create RepairModule and register in AppModule"
```

---

## Task 7: 创建图片上传功能

**Files:**
- Create: `apps/api/src/modules/repair/repair-image.service.ts`
- Create: `apps/api/src/modules/repair/repair-image.controller.ts`

**Step 1: 创建图片 Service**

```typescript
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RepairImage } from './entities/repair-image.entity';

@Injectable()
export class RepairImageService {
  constructor(
    @InjectRepository(RepairImage)
    private repairImageRepository: Repository<RepairImage>,
  ) {}

  async findByRepairOrder(repairOrderId: number) {
    return this.repairImageRepository.find({
      where: { repairOrderId },
      order: { createdAt: 'ASC' },
    });
  }

  async create(repairOrderId: number, imagePath: string, thumbnailPath?: string) {
    const image = this.repairImageRepository.create({
      repairOrderId,
      imagePath,
      thumbnailPath,
    });
    return this.repairImageRepository.save(image);
  }

  async remove(id: number) {
    const image = await this.repairImageRepository.findOne({ where: { id } });
    if (!image) {
      throw new NotFoundException(`图片 ${id} 不存在`);
    }
    return this.repairImageRepository.remove(image);
  }
}
```

**Step 2: 创建图片 Controller**

```typescript
import { Controller, Get, Post, Param, Delete, ParseIntPipe, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { RepairImageService } from './repair-image.service';
import { diskStorage } from 'multer';
import { extname } from 'path';

@ApiTags('repair-images')
@Controller('repair-images')
export class RepairImageController {
  constructor(private repairImageService: RepairImageService) {}

  @Get('order/:orderId')
  @ApiOperation({ summary: '获取报修单的图片列表' })
  async findByRepairOrder(@Param('orderId', ParseIntPipe) orderId: number) {
    return this.repairImageService.findByRepairOrder(orderId);
  }

  @Post(':orderId')
  @ApiOperation({ summary: '上传报修单图片' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file', {
    storage: diskStorage({
      destination: './uploads/repair-images',
      filename: (req, file, callback) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = extname(file.originalname);
        callback(null, `repair-${uniqueSuffix}${ext}`);
      },
    }),
  }))
  async uploadImage(
    @Param('orderId', ParseIntPipe) orderId: number,
    @UploadedFile() file: Express.Multer.File,
  ) {
    const imagePath = `/uploads/repair-images/${file.filename}`;
    const image = await this.repairImageService.create(orderId, imagePath);
    return image;
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除报修单图片' })
  async remove(@Param('id', ParseIntPipe) id: number) {
    return this.repairImageService.remove(id);
  }
}
```

**Step 3: 在 repair.module.ts 中添加**

```typescript
import { RepairImageService } from './repair-image.service';
import { RepairImageController } from './repair-image.controller';

@Module({
  imports: [TypeOrmModule.forFeature([RepairOrder, RepairImage])],
  controllers: [RepairOrderController, RepairImageController],
  providers: [RepairOrderService, RepairImageService],
  exports: [RepairOrderService, RepairImageService],
})
```

**Step 4: 创建上传目录**

```bash
mkdir -p uploads/repair-images
```

**Step 5: 提交**

```bash
git add apps/api/src/modules/repair/repair-image.service.ts apps/api/src/modules/repair/repair-image.controller.ts apps/api/src/modules/repair/repair.module.ts
git commit -m "feat(repair): add image upload functionality with FileInterceptor"
```

---

## Task 8: 验证和测试

**Step 1: TypeScript 编译检查**

Run: `cd apps/api && npx tsc --noEmit`
Expected: 无错误

**Step 2: 启动开发服务器**

Run: `cd apps/api && npm run start:dev`
Expected: 服务正常启动，无报错

**Step 3: 访问 Swagger 文档**

Open: `http://localhost:3000/api/docs`
Verify: 可以看到 repair-orders 和 repair-images 的 API 文档

**Step 4: 提交**

```bash
git commit --allow-empty -m "docs(repair): verify module works with Swagger"
```
