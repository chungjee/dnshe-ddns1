# AGENTS.md - His2026 Development Guide

## Project Overview

His2026 is a university housing management information system built with:
- **Backend**: NestJS 10 + TypeORM + MySQL + Redis
- **Frontend**: React 18 + TypeScript + Ant Design + Vite
- **DXF Service**: Python Flask + ezdxf

## Build, Lint, and Test Commands

### Root Commands (from project root)
```bash
# Install dependencies
pnpm install

# Build all apps
pnpm build
pnpm build:api     # Build NestJS API only
pnpm build:web     # Build React frontend only

# Development
pnpm dev           # Start both API and web in parallel
pnpm dev:api       # Start NestJS API with hot reload (port 30000)
pnpm dev:web       # Start Vite dev server (port 1159)

# Docker
pnpm docker:up     # Start all services with Docker Compose
pnpm docker:down   # Stop all services
pnpm docker:build  # Build Docker images
```

### API Commands (from apps/api)
```bash
# Run API (must be in apps/api directory)
cd apps/api

# Linting
pnpm lint          # Run ESLint with auto-fix

# Testing
pnpm test                    # Run all tests
pnpm test:watch             # Run tests in watch mode
pnpm test:cov               # Run tests with coverage
pnpm test:debug             # Debug tests with Node inspector
pnpm test:e2e               # Run e2e tests

# Run a single test file
pnpm test -- visualization.service.spec.ts
pnpm test -- src/modules/user/user.service.spec.ts
pnpm test:watch -- src/modules/visualization/__tests__/visualization.service.spec.ts

# Start
pnpm start                  # Start production build
pnpm start:dev             # Start with hot reload
pnpm start:debug           # Start with debug mode
pnpm start:prod            # Run compiled JS
```

## Code Style Guidelines

### TypeScript Configuration
- **Target**: ES2021
- **Module**: CommonJS
- **Path Aliases**: Use `@modules/*`, `@common/*`, `@config/*` for imports
- **Strict Mode**: Enabled (strictNullChecks: true)
- **Decorators**: Enabled for TypeORM and NestJS

### Naming Conventions

#### Files
- **Entities**: `*.entity.ts` (e.g., `user.entity.ts`)
- **Services**: `*.service.ts` (e.g., `user.service.ts`)
- **Controllers**: `*.controller.ts` (e.g., `user.controller.ts`)
- **Modules**: `*.module.ts` (e.g., `user.module.ts`)
- **DTOs**: `*.dto.ts` (e.g., `create-user.dto.ts`)
- **Tests**: `*.spec.ts` (e.g., `user.service.spec.ts`)
- **Test directory**: `__tests__/`

#### Classes and Variables
- **Classes**: PascalCase (e.g., `UserService`, `VisualizationData`)
- **Variables/Methods**: camelCase (e.g., `findOne`, `userRepository`)
- **Constants**: UPPER_SNAKE_CASE
- **Entity Columns**: snake_case in DB, camelCase in code

```typescript
// Good
export class UserService {
  private readonly userRepository: Repository<User>;
  
  async findAll(page: number, limit: number): Promise<User[]> {
    // ...
  }
}

// Entity columns use snake_case in decorator
@Entity('users')
export class User {
  @Column({ name: 'user_type', length: 50 })
  userType: string;
}
```

### Import Organization

Order imports strictly:
1. External NestJS/TypeORM packages
2. External third-party packages
3. Internal path aliases (`@modules/*`, `@common/*`, `@config/*`)
4. Relative imports (local files)

```typescript
// 1. NestJS packages
import { Injectable, NotFoundException, Controller, Get, Post, Body, Param } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

// 2. Third-party
import { classToPlain, plainToClass } from 'class-transformer';
import { IsString, IsNumber } from 'class-validator';

// 3. Internal aliases
import { User } from '@modules/user/entities/user.entity';
import { JwtAuthGuard } from '@modules/auth/guards/jwt-auth.guard';
import { CreateUserDto } from './dto/create-user.dto';
```

### Entity Design

```typescript
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true, length: 50 })
  username: string;

  @Column({ name: 'password_hash', length: 255 })
  passwordHash: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
```

### Service Patterns

```typescript
@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async findAll(page: number = 1, limit: number = 10, filters?: any) {
    const queryBuilder = this.userRepository.createQueryBuilder('user');
    
    if (filters?.userType) {
      queryBuilder.andWhere('user.user_type = :userType', { userType: filters.userType });
    }
    
    const [data, total] = await queryBuilder
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: number) {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException(`用户 ${id} 不存在`);
    }
    return user;
  }
}
```

### Controller Patterns

```typescript
@ApiTags('users')
@Controller('users')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class UserController {
  constructor(private userService: UserService) {}

  @Get()
  @ApiOperation({ summary: '获取用户列表' })
  async findAll(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ) {
    return this.userService.findAll(page, limit);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取用户详情' })
  async findOne(@Param('id') id: number) {
    return this.userService.findOne(+id);
  }
}
```

### Error Handling

- Use NestJS built-in exceptions (`NotFoundException`, `BadRequestException`, `UnauthorizedException`, `ForbiddenException`)
- Throw with Chinese error messages for user-facing errors
- Use generic messages for internal errors (log details)

```typescript
// Good
throw new NotFoundException(`用户 ${id} 不存在`);
throw new BadRequestException('用户名或密码错误');
throw new UnauthorizedException('请先登录');
throw new ForbiddenException('无权限访问');

// Always catch and rethrow with user-friendly message
try {
  await this.userRepository.save(user);
} catch (error) {
  this.logger.error(`Failed to save user: ${error.message}`, error.stack);
  throw new InternalServerErrorException('保存用户失败，请稍后重试');
}
```

### Testing Patterns

```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserService } from './user.service';
import { User } from './entities/user.entity';

describe('UserService', () => {
  let service: UserService;
  let userRepository: Repository<User>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        {
          provide: getRepositoryToken(User),
          useValue: {
            findOne: jest.fn(),
            find: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
            createQueryBuilder: jest.fn(() => ({
              where: jest.fn().mockReturnThis(),
              andWhere: jest.fn().mockReturnThis(),
              skip: jest.fn().mockReturnThis(),
              take: jest.fn().mockReturnThis(),
              getManyAndCount: jest.fn().mockResolvedValue([[], 0]),
            })),
          },
        },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
    userRepository = module.get<Repository<User>>(getRepositoryToken(User));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findOne', () => {
    it('should return user when found', async () => {
      const mockUser = { id: 1, username: 'admin' } as User;
      jest.spyOn(userRepository, 'findOne').mockResolvedValue(mockUser);

      const result = await service.findOne(1);
      expect(result).toEqual(mockUser);
    });

    it('should throw NotFoundException when not found', async () => {
      jest.spyOn(userRepository, 'findOne').mockResolvedValue(null);

      await expect(service.findOne(999)).rejects.toThrow('用户 999 不存在');
    });
  });
});
```

### API Documentation

Use Swagger decorators for all endpoints:
- `@ApiTags('module-name')` - Group endpoints
- `@ApiOperation({ summary: '...' })` - Describe endpoint
- `@ApiBearerAuth()` - Mark as authenticated
- `@ApiQuery()` - Document query parameters
- `@ApiBody()` - Document request body

```typescript
@ApiTags('users')
@Controller('users')
export class UserController {
  @Post()
  @ApiOperation({ summary: '创建用户' })
  @ApiBody({ type: CreateUserDto })
  async create(@Body() createUserDto: CreateUserDto) {
    return this.userService.create(createUserDto);
  }
}
```

### General Guidelines

1. **No comments** unless explaining complex business logic
2. Use **async/await** consistently, avoid .then() chains
3. Always **type** function parameters and return values
4. Use **DTOs** for input validation with class-validator
5. Use **Swagger** for API documentation
6. Use **repository pattern** with TypeORM
7. Use **query builder** for complex queries
8. Use **pagination** for list endpoints
9. Use **soft deletes** where appropriate
10. Use **transactions** for multi-table operations
