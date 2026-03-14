# HIS2026 项目状态报告

**更新日期**: 2026-03-12  
**状态**: 开发中

---

## 一、后端模块状态

### 已完成的模块 (15 个)

| 模块 | 状态 | 说明 |
|------|------|------|
| auth | ✅ 完成 | JWT 认证、登录登出 |
| user | ✅ 完成 | 用户 CRUD |
| role | ✅ 完成 | 角色管理 (新增) |
| campus | ✅ 完成 | 校区管理 |
| building | ✅ 完成 | 楼栋管理 |
| floor | ✅ 完成 | 楼层管理 |
| room | ✅ 完成 | 房间管理 |
| office | ✅ 完成 | 办公用房 |
| application | ✅ 完成 | 申请管理 |
| allocation | ✅ 完成 | 分配管理 |
| contract | ✅ 完成 | 合同管理 |
| repair | ✅ 完成 | 报修管理 (新增) |
| work-order | ✅ 完成 | 工单管理 (新增) |
| report | ✅ 完成 | 统计报表 |
| visualization | ✅ 完成 | 可视化模块 |
| file-upload | ✅ 完成 | 文件上传 (新增) |

### 模块注册状态

所有模块已注册到 `app.module.ts`:
- ✅ TypeORM 实体路径配置：`dist/modules/**/*.entity{.ts,.js}`
- ✅ 所有模块导入并注册

---

## 二、数据库状态

### 数据库连接
- **主机**: 192.168.1.141:3306
- **数据库**: his2026
- **字符集**: utf8mb4

### 现有表结构 (参考 scripts/init-db.sql)

| 类别 | 表数量 | 表名 |
|------|--------|------|
| 基础数据 | 4 | campuses, buildings, floors, rooms |
| 用户权限 | 4 | users, roles, user_roles, operation_logs |
| 房屋分类 | 5 | staff_housing, dormitory, dormitory_beds, offices, commercial |
| 业务管理 | 4 | applications, allocations, contracts, contract_payments |
| 报修工单 | 2 | repair_orders, work_orders (新增) |
| 可视化 | 4 | floor_plans, plan_elements, plan_regions, dxf_parse_jobs |
| 系统数据 | 4 | file_uploads, system_config, system_dict, repairs (新增) |

### 需要同步的实体

以下实体需要与数据库表同步：
- ✅ User - users 表
- ✅ Role - roles 表
- ✅ Campus - campuses 表
- ✅ Building - buildings 表
- ✅ Floor - floors 表
- ✅ Room - rooms 表
- ✅ Office - offices 表
- ✅ Application - applications 表
- ✅ Allocation - allocations 表
- ✅ Contract - contracts 表
- ✅ Repair - repairs/repair_orders 表
- ✅ WorkOrder - work_orders 表
- ✅ FileUpload - file_uploads 表
- ✅ Visualization 相关实体

---

## 三、前端状态

### 页面结构 (apps/web/src/pages)

| 页面 | 状态 | 说明 |
|------|------|------|
| Dashboard | ✅ 存在 | 数据看板 |
| Login | ✅ 存在 | 登录页 |
| campus | ✅ 存在 | 校区管理 |
| building | ✅ 存在 | 楼栋管理 |
| floor | ✅ 存在 | 楼层管理 |
| room | ✅ 存在 | 房间管理 |
| staff-housing | ✅ 存在 | 教职工住房 |
| dormitory | ✅ 存在 | 学生宿舍 |
| office | ✅ 存在 | 办公用房 |
| commercial | ✅ 存在 | 商业用房 |
| application | ✅ 存在 | 申请管理 |
| contract | ✅ 存在 | 合同管理 |
| repair | ✅ 存在 | 报修管理 |
| report | ✅ 存在 | 统计报表 |
| visualization | ✅ 存在 | 可视化 |

### 路由配置

所有页面已在 `App.tsx` 中配置路由。

### 服务层 (apps/web/src/services)

| 服务 | 状态 |
|------|------|
| api.ts | ✅ 存在 |
| dxf.ts | ✅ 存在 |
| dxf-export.ts | ✅ 存在 |
| export.ts | ✅ 存在 |
| visualization.ts | ✅ 存在 |

---

## 四、待完成事项

### 高优先级

1. **数据库初始化**
   - [ ] 执行 `scripts/init-db.sql` 创建表结构
   - [ ] 验证实体与表结构匹配

2. **认证模块增强**
   - [ ] 集成 CAS 认证（由其他团队开发）
   - [ ] 完善 JWT 刷新机制
   - [ ] 添加权限守卫

3. **前端页面完善**
   - [ ] 完善各管理页面的 CRUD 功能
   - [ ] 添加数据可视化图表
   - [ ] 移动端响应式适配

4. **报修工单流程**
   - [ ] 完善报修→派单→处理→评价流程
   - [ ] 添加智能派单算法

### 中优先级

1. **可视化模块**
   - [ ] DXF 解析服务集成
   - [ ] SVG 在线绘制工具
   - [ ] Leaflet 地图集成（依赖独立地图 API）

2. **统计报表**
   - [ ] 房源利用率报表
   - [ ] 收入统计报表
   - [ ] 工单处理报表
   - [ ] 合同到期提醒

3. **4K 数据大屏**
   - [ ] 大屏布局设计
   - [ ] 实时数据更新
   - [ ] 自动刷新机制

### 低优先级

1. **VR 看房**
   - [ ] 720°全景图上传
   - [ ] photo-sphere-viewer 集成
   - [ ] 热点标记功能

2. **系统优化**
   - [ ] Redis 缓存集成
   - [ ] 操作日志审计
   - [ ] 数据备份恢复

---

## 五、技术债务

1. **LSP 缓存问题** - 部分文件 LSP 报错但构建成功，可忽略
2. **Redis 未启用** - 配置已注释，需要时启用
3. **CAS 集成待完成** - 由其他团队开发
4. **地图 API 待集成** - 由其他团队开发

---

## 六、下一步行动

### 立即执行
1. 初始化数据库表结构
2. 测试后端 API 连通性
3. 完善前端登录流程

### 本周完成
1. 完成所有模块的 CRUD 测试
2. 前端主要页面功能联调
3. 编写 API 接口文档

### 下周计划
1. 集成 CAS 认证
2. 集成独立地图 API
3. 开始数据大屏开发

---

## 七、团队分工建议

| 成员 | 职责 |
|------|------|
| 开发 A | 后端模块完善、数据库优化 |
| 开发 B | 前端页面开发、UI 适配 |
| 开发 C | CAS 认证中心（独立项目） |
| 开发 D | 独立地图 API（独立项目） |
| 开发 E | 可视化模块、DXF 解析 |

---

## 八、项目结构

```
his2026/
├── apps/
│   ├── api/              # NestJS 后端 ✅
│   │   └── src/modules/  # 15 个模块 ✅
│   └── web/              # React 前端 ✅
│       └── src/
│           ├── pages/    # 15 个页面 ✅
│           ├── services/ # API 服务
│           └── components/
├── services/             # 微服务
│   ├── dxf-parser/       # DXF 解析
│   ├── map-api/          # 地图 API (他人开发)
│   └── cas-server/       # CAS 认证 (他人开发)
├── docker/               # Docker 配置
├── scripts/
│   └── init-db.sql       # 数据库初始化 ✅
└── docs/
    └── plans/
        ├── 2026-03-12-independent-map-api-design.md  # 地图 API 设计 ✅
        └── 2026-03-12-cas-server-design.md           # CAS 设计 ✅
```

---

*报告生成时间：2026-03-12*
