# 房屋管理系统需求分析文档

**文档版本**: v1.0  
**创建日期**: 2026-03-15  
**项目名称**: His2026 - 高校房屋管理信息系统

---

## 1. 项目概述

### 1.1 项目背景
His2026 是一个面向高校的房屋管理信息系统，用于管理校区内的各类房产资源，包括教职工住房、学生宿舍、办公用房和商业用房。

### 1.2 技术栈
| 层级 | 技术选型 |
|------|---------|
| 后端 | NestJS 10 + TypeORM + MySQL + Redis |
| 前端 | React 18 + TypeScript + Ant Design + Vite |
| DXF 服务 | Python Flask + ezdxf |

### 1.3 系统架构
```
His2026/
├── apps/
│   ├── api/          # NestJS 后端 (端口 30000)
│   └── web/          # React 前端 (端口 1159)
├── services/
│   └── dxf-parser/   # Python Flask DXF 服务 (端口 5000)
├── docker/           # Docker Compose 配置
└── uploads/          # 文件上传目录
```

---

## 2. 功能模块

### 2.1 已实现模块

#### 基础数据模块
| 模块名称 | API 端点 | 状态 | 说明 |
|---------|---------|------|------|
| 校区管理 | `/api/v1/campuses` | ✅ | 管理校区基本信息 |
| 楼栋管理 | `/api/v1/buildings` | ✅ | 管理楼栋信息 |
| 楼层管理 | `/api/v1/floors` | ✅ | 管理楼层信息 |
| 房间管理 | `/api/v1/rooms` | ✅ | 管理房间基本信息 |

#### 业务管理模块
| 模块名称 | API 端点 | 状态 | 说明 |
|---------|---------|------|------|
| 办公用房 | `/api/v1/offices` | ✅ | 办公用房管理 |
| 用户管理 | `/api/v1/users` | ✅ | 用户信息管理 |
| 角色管理 | `/api/v1/roles` | ✅ | 角色权限管理 |
| 申请管理 | `/api/v1/applications` | ✅ | 住房申请管理 |
| 合同管理 | `/api/v1/contracts` | ✅ | 合同信息管理 |
| 报修管理 | `/api/v1/repairs` | ✅ | 报修请求管理 |
| 工单管理 | `/api/v1/work-orders` | ✅ | 维修工单管理 |
| 分配管理 | `/api/v1/allocations` | ✅ | 住房分配管理 |

#### 统计与可视化
| 模块名称 | API 端点 | 状态 | 说明 |
|---------|---------|------|------|
| 统计报表 | `/api/v1/reports` | ✅ | 各类统计报表 |
| 房源可视化 | `/api/v1/visualization` | ✅ | 房源可视化展示 |
| 文件上传 | `/api/v1/files` | ✅ | 文件上传管理 |

### 2.2 新增模块（本次实现）

| 模块名称 | API 端点 | 状态 | 说明 |
|---------|---------|------|------|
| 教职工住房 | `/api/v1/staff-housing` | ✅ | 教职工住房分配管理 |
| 学生宿舍 | `/api/v1/dormitory` | ✅ | 学生宿舍床位管理 |
| 商业用房 | `/api/v1/commercial` | ✅ | 商业用房租赁管理 |

---

## 3. 数据模型

### 3.1 核心实体关系

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Campus    │────<│  Building   │────<│    Floor    │
│   (校区)     │     │   (楼栋)     │     │   (楼层)     │
└─────────────┘     └─────────────┘     └─────────────┘
                                               │
                                               │ 1:N
                                               ▼
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│    User     │────<│   Room      │────<│  Dormitory  │
│   (用户)     │     │   (房间)     │     │   (宿舍)     │
└─────────────┘     └─────────────┘     └─────────────┘
       │                  │
       │                  │ 1:1
       │                  ▼
       │          ┌─────────────┐
       │          │  Commercial │
       │          │  (商业用房)  │
       │          └─────────────┘
       │
       │ 1:N
       ▼
┌─────────────┐
│StaffHousing │
│(教职工住房) │
└─────────────┘
```

### 3.2 新增数据表结构

#### 3.2.1 教职工住房表 (`staff_housing`)
```sql
CREATE TABLE `staff_housing` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `room_id` int(11) NOT NULL,
  `employee_id` int(11) NOT NULL,
  `housing_type` varchar(50) NOT NULL COMMENT 'transit-周转房，welfare-福利房',
  `rent_standard` decimal(10,2) DEFAULT NULL COMMENT '租金标准 (元/月)',
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `status` varchar(50) NOT NULL DEFAULT 'active' COMMENT 'active-生效中，expired-已过期，terminated-已终止',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_room_id` (`room_id`),
  KEY `idx_employee_id` (`employee_id`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

#### 3.2.2 宿舍表 (`dormitory`)
```sql
CREATE TABLE `dormitory` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `room_id` int(11) NOT NULL,
  `bed_count` int(11) NOT NULL COMMENT '床位数量',
  `occupied_beds` int(11) NOT NULL DEFAULT 0 COMMENT '已占用床位',
  `gender_limit` varchar(50) DEFAULT NULL COMMENT 'male-男，female-女，mixed-混合',
  `grade_limit` varchar(100) DEFAULT NULL COMMENT '年级限制',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_room_id` (`room_id`),
  KEY `idx_gender_limit` (`gender_limit`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

#### 3.2.3 商业用房表 (`commercial`)
```sql
CREATE TABLE `commercial` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `room_id` int(11) NOT NULL,
  `contract_id` int(11) DEFAULT NULL,
  `tenant_name` varchar(100) DEFAULT NULL,
  `tenant_contact` varchar(50) DEFAULT NULL,
  `tenant_phone` varchar(20) DEFAULT NULL,
  `rent_amount` decimal(12,2) DEFAULT 0.00,
  `rent_frequency` enum('monthly','quarterly','yearly') DEFAULT 'monthly',
  `deposit_amount` decimal(12,2) DEFAULT 0.00,
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `status` enum('available','rented','maintenance') DEFAULT 'available',
  `deleted_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_room_id` (`room_id`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

---

## 4. API 接口规范

### 4.1 RESTful 规范

所有模块遵循统一的 RESTful API 设计：

| 方法 | 端点 | 说明 |
|------|------|------|
| GET | `/api/v1/{resource}` | 获取资源列表（分页） |
| GET | `/api/v1/{resource}/:id` | 获取单个资源详情 |
| POST | `/api/v1/{resource}` | 创建新资源 |
| PUT | `/api/v1/{resource}/:id` | 更新资源 |
| DELETE | `/api/v1/{resource}/:id` | 删除资源 |

### 4.2 认证方式
- 使用 JWT Bearer Token 认证
- Token 通过 `Authorization: Bearer <token>` 头传递
- Token 有效期：2 小时

### 4.3 响应格式
```json
{
  "data": [],
  "total": 0,
  "page": 1,
  "limit": 10,
  "totalPages": 0
}
```

---

## 5. 前端页面

### 5.1 菜单结构
```
房屋管理系统
├── 工作台
├── 校区管理
├── 楼栋管理
├── 楼层管理
├── 房间管理
├── 房屋管理
│   ├── 教职工住房 ✅
│   ├── 学生宿舍 ⏳
│   ├── 办公用房 ✅
│   └── 商业用房 ⏳
├── 业务管理
│   ├── 申请管理
│   ├── 合同管理
│   └── 报修管理
├── 统计报表
└── 房源可视化
```

### 5.2 待完成前端页面
- [ ] 学生宿舍管理页面
- [ ] 商业用房管理页面

---

## 6. 待办事项

### 6.1 高优先级
1. [ ] 创建学生宿舍管理前端页面
2. [ ] 创建商业用房管理前端页面
3. [ ] 修复 Room 类型定义（`name` 字段应为 `roomName`）

### 6.2 中优先级
1. [ ] 添加数据初始化脚本
2. [ ] 完善 API 文档（Swagger）
3. [ ] 添加单元测试

### 6.3 低优先级
1. [ ] Redis 缓存集成
2. [ ] 导出功能增强
3. [ ] 批量操作支持

---

## 7. 已知问题

### 7.1 已修复
- ✅ 前后端 API 路径不匹配（`/campus` vs `/campuses`）
- ✅ DTO 验证问题（URL 参数类型转换）
- ✅ JWT Secret 不一致问题
- ✅ 楼层选择器禁用状态问题
- ✅ 房间数据字段映射问题

### 7.2 待修复
- ⏳ DXF 服务 Python 依赖未安装
- ⏳ 部分前端页面缺少后端 API 支持

---

## 8. 部署说明

### 8.1 开发环境启动
```bash
# 安装依赖
pnpm install

# 启动开发服务器（API + Web）
pnpm dev

# 或分别启动
pnpm dev:api   # API 端口 30000
pnpm dev:web   # Web 端口 1159
```

### 8.2 数据库配置
```bash
# 执行数据库初始化
mysql -h <host> -u <user> -p <database> < scripts/init-db.sql

# 执行新增表结构
mysql -h <host> -u <user> -p <database> < scripts/create-housing-tables.sql
```

### 8.3 Docker 部署
```bash
# 启动所有服务
pnpm docker:up

# 停止所有服务
pnpm docker:down
```

---

## 9. 变更记录

### v1.0 (2026-03-15)
- 新增：教职工住房模块
- 新增：学生宿舍模块
- 新增：商业用房模块
- 修复：房间管理字段映射问题
- 修复：楼层选择器禁用状态问题

---

**文档结束**
