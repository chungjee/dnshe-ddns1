# 需求分析优化建议

**文档版本**: v1.0  
**创建日期**: 2026-03-15  
**基于文档**: `2026-03-15-requirements-analysis.md`

---

## 1. 架构优化建议

### 1.1 当前状态
- ✅ 前后端分离架构
- ✅ RESTful API 设计
- ✅ JWT 认证
- ⚠️ Redis 缓存未启用（已注释）

### 1.2 优化建议

#### 建议 1：启用 Redis 缓存
**目的**: 提升热点数据访问速度，减轻数据库压力

**缓存策略**:
```typescript
// 推荐缓存的数据
- 用户信息 (30 分钟)
- 校区/楼栋/楼层列表 (1 小时)
- 房间详情 (10 分钟)
- 统计数据 (5 分钟)
```

**实施方案**:
```typescript
// 1. 启用 docker/monitoring.yml 中的 Redis 配置
// 2. 在 app.module.ts 中取消 RedisModule 注释
// 3. 添加缓存装饰器
@Injectable()
export class CampusService {
  constructor(
    @InjectRepository(Campus)
    private campusRepository: Repository<Campus>,
    @InjectRedis() private redis: Redis,
  ) {}

  async findAll(page: number, limit: number) {
    const cacheKey = `campus:list:${page}:${limit}`;
    const cached = await this.redis.get(cacheKey);
    if (cached) return JSON.parse(cached);

    const result = await this.repository.findAndCount({...});
    await this.redis.setex(cacheKey, 3600, JSON.stringify(result));
    return result;
  }
}
```

**优先级**: 中

---

#### 建议 2：添加请求限流
**目的**: 防止 API 滥用，保护系统稳定性

**实施方案**:
```typescript
// 使用 @nestjs/throttler
import { ThrottlerModule } from '@nestjs/throttler';

@Module({
  imports: [
    ThrottlerModule.forRoot([{
      ttl: 60000,     // 1 分钟
      limit: 30,      // 最多 30 次请求
    }]),
  ],
})
export class AppModule {}
```

**限流策略**:
| 端点类型 | 限制 | 说明 |
|---------|------|------|
| 认证接口 | 5 次/分钟 | 防止暴力破解 |
| 查询接口 | 30 次/分钟 | 正常查询频率 |
| 写入接口 | 10 次/分钟 | 防止恶意提交 |
| 导出接口 | 3 次/分钟 | 资源密集型操作 |

**优先级**: 高

---

#### 建议 3：添加操作日志
**目的**: 审计用户操作，便于问题追踪

**实施方案**:
```typescript
// 1. 创建操作日志实体
@Entity('operation_logs')
export class OperationLog {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'user_id' })
  userId: number;

  @Column({ name: 'action' })
  action: string; // CREATE, UPDATE, DELETE

  @Column({ name: 'resource' })
  resource: string; // campus, building, room

  @Column({ name: 'resource_id' })
  resourceId: number;

  @Column({ name: 'old_value', type: 'json', nullable: true })
  oldValue: any;

  @Column({ name: 'new_value', type: 'json', nullable: true })
  newValue: any;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}

// 2. 创建日志装饰器
export const LogOperation = (options: { resource: string; action: string }) => {
  return createDecorator(async (target, key, descriptor) => {
    const original = descriptor.value;
    descriptor.value = async function(...args: any[]) {
      const result = await original.apply(this, args);
      // 记录操作日志
      await this.operationLogService.create({
        userId: args[0].user.id,
        resource: options.resource,
        action: options.action,
        // ...
      });
      return result;
    };
  });
};
```

**优先级**: 中

---

## 2. 数据模型优化

### 2.1 当前问题
- ⚠️ `commercial` 表结构与其他模块不一致
- ⚠️ 缺少软删除统一支持
- ⚠️ 缺少数据权限控制

### 2.2 优化建议

#### 建议 1：统一软删除模式
**目的**: 所有模块支持统一的软删除机制

**实施方案**:
```typescript
// 1. 创建基类实体
export abstract class BaseEntity {
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt: Date;
}

// 2. 所有实体继承基类
export class Campus extends BaseEntity {
  // ...
}

// 3. 查询时自动过滤已删除
const query = repository.createQueryBuilder('entity');
if (!withDeleted) {
  query.andWhere('entity.deleted_at IS NULL');
}
```

**优先级**: 中

---

#### 建议 2：添加数据权限
**目的**: 控制不同角色对用户数据的访问

**权限模型**:
| 角色 | 校区 | 楼栋 | 房间 | 用户数据 |
|------|------|------|------|---------|
| 系统管理员 | 全部 | 全部 | 全部 | 全部 |
| 校区管理员 | 本校区 | 本校区 | 本校区 | 本校区 |
| 普通用户 | 查看 | - | 本房间 | 个人 |

**实施方案**:
```typescript
// 1. 创建权限装饰器
export const RequirePermissions = (...permissions: string[]) => {
  return createDecorator(async (target, key, descriptor) => {
    const original = descriptor.value;
    descriptor.value = async function(ctx: Context, ...args: any[]) {
      const user = ctx.user;
      const hasPermission = await this.roleService.hasPermissions(
        user.roleId,
        permissions,
      );
      if (!hasPermission) {
        throw new ForbiddenException('权限不足');
      }
      return original.apply(this, args);
    };
  });
};

// 2. 在控制器中使用
@Get()
@RequirePermissions('campus:list')
async findAll() {
  // ...
}
```

**优先级**: 高

---

## 3. API 优化建议

### 3.1 批量操作支持

**当前问题**: 只支持单条记录操作，批量导入效率低

**建议方案**:
```typescript
// 1. 批量创建
@Post('/batch')
async createBatch(@Body() dto: CreateCampusDto[]) {
  return this.campusService.createBatch(dto);
}

// 2. 批量删除
@Delete('/batch')
async deleteBatch(@Body('ids') ids: number[]) {
  return this.campusService.deleteBatch(ids);
}

// 3. 导入功能
@Post('/import')
@UseInterceptors(FileInterceptor('file'))
async import(@UploadedFile() file: Express.Multer.File) {
  return this.campusService.importFromExcel(file.buffer);
}
```

**优先级**: 中

---

### 3.2 高级查询支持

**当前问题**: 查询功能有限，不支持复杂筛选

**建议方案**:
```typescript
// 使用 nestjs-query 或自定义查询构建器
@Query()
async findAdvanced(
  @Query() query: QueryDto<Campus>,
  @Body() filter: CampusFilterDto,
) {
  return this.campusService.query(query, filter);
}

// 支持复杂筛选
{
  "campus": {
    "filter": {
      "name": { "like": "主校区" },
      "code": { "in": ["MAIN", "EAST"] },
      "createdAt": { "gte": "2024-01-01" }
    },
    "sorting": [{ "field": "createdAt", "order": "DESC" }],
    "paging": { "limit": 10, "offset": 0 }
  }
}
```

**优先级**: 低

---

## 4. 前端优化建议

### 4.1 状态管理优化

**当前问题**: 使用 Zustand，但状态分散

**建议方案**:
```typescript
// 1. 统一状态管理
interface AppState {
  auth: AuthState;
  campus: CampusState;
  building: BuildingState;
  // ...
}

// 2. 添加状态持久化
const useStore = create<AppState>()(
  persist(
    (set) => ({...}),
    {
      name: 'his2026-storage',
      partialize: (state) => ({ 
        auth: state.auth,
        // 只持久化必要状态
      }),
    },
  ),
);
```

**优先级**: 低

---

### 4.2 组件复用

**当前问题**: 各页面表单组件重复

**建议方案**:
```typescript
// 1. 创建通用表单组件
export const EntityForm = <T,>({
  columns,
  onSubmit,
  initialValues,
}: EntityFormProps<T>) => {
  // 通用表单逻辑
};

// 2. 页面中使用
<EntityForm<Campus>
  columns={campusFormColumns}
  onSubmit={handleSubmit}
  initialValues={editingItem}
/>
```

**优先级**: 中

---

## 5. 测试建议

### 5.1 单元测试覆盖率

**目标**: 核心业务代码覆盖率 > 80%

**重点测试**:
- Service 层业务逻辑
- DTO 验证逻辑
- 权限控制逻辑

**实施方案**:
```bash
# 运行测试并生成覆盖率报告
pnpm test:cov

# 查看覆盖率报告
open apps/api/coverage/index.html
```

**优先级**: 中

---

### 5.2 E2E 测试

**目标**: 核心流程自动化测试

**测试场景**:
1. 用户登录流程
2. 校区 CRUD 操作
3. 房间分配流程
4. 报修处理流程

**实施方案**:
```typescript
// 使用 Playwright
test('should create a new campus', async ({ page }) => {
  await page.goto('/campus');
  await page.click('button:has-text("新增校区")');
  await page.fill('input[name="name"]', '测试校区');
  await page.fill('input[name="code"]', 'TEST');
  await page.click('button:has-text("确定")');
  await expect(page.locator('text=测试校区')).toBeVisible();
});
```

**优先级**: 高

---

## 6. 部署优化

### 6.1 Docker 优化

**当前问题**: 镜像体积大，构建慢

**建议方案**:
```dockerfile
# 多阶段构建
FROM node:20-alpine AS builder
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install --frozen-lockfile
COPY . .
RUN pnpm build

FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/apps/api/dist ./dist
COPY --from=builder /app/apps/api/package.json ./package.json
RUN npm install --production
CMD ["node", "dist/main.js"]
```

**优先级**: 低

---

### 6.2 CI/CD 流程

**建议方案**:
```yaml
# .github/workflows/ci.yml
name: CI/CD

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: pnpm/action-setup@v2
      - run: pnpm install
      - run: pnpm lint
      - run: pnpm test:cov
      - run: pnpm build

  deploy:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - run: docker build -t his2026-api .
      - run: docker push his2026-api
```

**优先级**: 中

---

## 7. 优先级汇总

| 优化项 | 优先级 | 预计工时 | 依赖 |
|-------|-------|---------|------|
| 请求限流 | 高 | 4h | 无 |
| 数据权限控制 | 高 | 16h | 角色模块 |
| E2E 测试 | 高 | 8h | 无 |
| Redis 缓存 | 中 | 8h | Redis 服务 |
| 操作日志 | 中 | 8h | 无 |
| 软删除统一 | 中 | 4h | 无 |
| 批量操作 | 中 | 8h | 无 |
| 组件复用 | 中 | 8h | 无 |
| CI/CD 流程 | 中 | 4h | GitHub |
| 高级查询 | 低 | 16h | nestjs-query |
| 状态管理优化 | 低 | 8h | 无 |
| Docker 优化 | 低 | 4h | 无 |

---

## 8. 下一步行动

1. **立即执行** (本周):
   - [ ] 启用请求限流
   - [ ] 添加 E2E 测试用例

2. **短期计划** (本月):
   - [ ] 实现数据权限控制
   - [ ] 启用 Redis 缓存
   - [ ] 添加操作日志

3. **长期计划** (下季度):
   - [ ] 批量操作支持
   - [ ] 组件复用重构
   - [ ] CI/CD 流程搭建

---

**文档结束**
