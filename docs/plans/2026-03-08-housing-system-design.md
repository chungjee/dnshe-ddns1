# 高校房屋管理信息系统 - 设计方案

**创建日期**: 2026-03-08  
**版本**: 1.0  
**状态**: 实施中

---

## 一、项目概述

### 1.1 项目背景

开发一套高校房屋管理信息系统，用于管理学校的：
- 教职工周转房/福利房
- 学生宿舍
- 办公用房
- 商业用房（校产）

### 1.2 目标用户

- 房产管理部门
- 教职工
- 学生

### 1.3 部署环境

- 学校内网部署
- 支持多角色权限（6 角色 RBAC）
- 中型规模（500-2000 并发用户）
- 支持移动端 H5

---

## 二、技术架构

### 2.1 技术栈选型

| 层级 | 技术选型 |
|------|----------|
| 前端 | React 18 + Ant Design 5 + TypeScript |
| 移动端 | 响应式 H5（同一套代码适配） |
| 后端 | NestJS + TypeORM + TypeScript |
| 数据库 | MySQL 8.0（主从读写分离） |
| 缓存 | Redis（会话、热点数据） |
| 部署 | Docker + Docker Compose |
| 文件存储 | 本地存储（报修图片、平面图） |

### 2.2 架构图

```
┌─────────────────────────────────────────────────────────────┐
│                      前端 (React SPA)                        │
│           React 18 + Ant Design 5 + TypeScript               │
│                    响应式 H5 (移动端适配)                      │
└─────────────────────────────────────────────────────────────┘
                              │
                              │ HTTP/REST
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    后端 (NestJS API)                         │
│           NestJS + TypeORM + JWT Auth                        │
│                      Redis (缓存/Session)                     │
└─────────────────────────────────────────────────────────────┘
                              │
              ┌───────────────┼───────────────┐
              │               │               │
              ▼               ▼               ▼
      ┌──────────────┐ ┌──────────────┐ ┌──────────────┐
      │    MySQL     │ │    Python    │ │   本地文件    │
      │   (主从)     │ │   DXF 解析服务  │ │    存储      │
      └──────────────┘ └──────────────┘ └──────────────┘
```

---

## 三、功能模块

### 3.1 模块划分

| 模块 | 功能描述 |
|------|----------|
| 用户权限模块 | 6 角色 RBAC、JWT 认证、操作日志审计 |
| 房源管理模块 | 多校区四级结构、4 类房屋、状态管理 |
| 分配管理模块 | 申请、审批、调换、退出 |
| 合同管理模块 | 商业用房合同、租金管理、到期提醒 |
| 报修管理模块 | 在线报修、工单派发、进度跟踪 |
| 统计报表模块 | 5 类报表（房源利用率/收入/工单/合同/人员） |
| 房源可视化模块 | DXF 解析、在线绘制、SVG/地图库双模式 |
| 系统设置模块 | 参数配置、字典管理、数据备份 |

### 3.2 角色权限

| 角色 | 权限说明 |
|------|----------|
| 系统管理员 | 用户管理、角色配置、系统设置 |
| 房产管理员 | 房源管理、分配审批、合同管理 |
| 教职工 | 申请房源、查看进度、在线报修 |
| 学生 | 宿舍申请、调宿申请、在线报修 |
| 部门领导 | 本部门用房审批 |
| 后勤人员 | 维修工单处理 |

---

## 四、数据库设计

### 4.1 命名规范

- 表名：snake_case（如 `room_types`, `floor_plans`）
- 字段名：snake_case（如 `user_id`, `room_number`）
- 软删除：关键业务表使用 `deleted_at` 字段

### 4.2 数据库 ER 图

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   campuses   │     │   buildings  │     │    floors    │     │    rooms     │
├──────────────┤     ├──────────────┤     ├──────────────┤     ├──────────────┤
│ id           │────▶│ id           │────▶│ id           │────▶│ id           │
│ name         │     │ campus_id    │     │ building_id  │     │ floor_id     │
│ address      │     │ name         │     │ floor_number │     │ room_number  │
│ code         │     │ code         │     │ area         │     │ room_name    │
└──────────────┘     │ building_type│     │ floor_plan_id│     │ room_type    │
                     └──────────────┘     └──────────────┘     │ area         │
                                                                │ status       │
                                                                │ campus_id    │
                                                                └──────────────┘
```

### 4.3 核心表结构

#### 用户与权限
```sql
users
├── id
├── username
├── password_hash
├── real_name
├── email
├── phone
├── department_id
├── user_type (faculty/student/staff)
├── status
├── created_at
└── updated_at

roles
├── id
├── name
├── code
├── description
└── permissions (JSON)

user_roles
├── user_id
├── role_id
└── created_at
```

#### 房源基础数据
```sql
campuses
├── id
├── name
├── code
├── address
├── latitude
├── longitude
└── map_image

buildings
├── id
├── campus_id
├── name
├── code
├── building_type (dormitory/office/commercial)
├── total_floors
├── total_rooms
├── area
├── year_built
└── floor_plan_id

floors
├── id
├── building_id
├── floor_number
├── area
├── room_count
└── floor_plan_image

rooms
├── id
├── campus_id
├── building_id
├── floor_id
├── room_number
├── room_name
├── room_type
├── usage_type (staff_housing/dormitory/office/commercial)
├── area
├── status (available/occupied/maintenance)
├── current_occupant_id
├── floor_plan_x (可视化坐标)
├── floor_plan_y
├── floor_plan_width
├── floor_plan_height
├── deleted_at
└── created_at
```

#### 房屋分类
```sql
staff_housing
├── id
├── room_id
├── employee_id
├── housing_type (transit/welfare)
├── rent_standard
├── start_date
├── end_date
├── status
└── deleted_at

dormitory
├── id
├── room_id
├── bed_count
├── occupied_beds
├── gender_limit
├── department_id
├── grade_limit
└── deleted_at

office
├── id
├── room_id
├── department_id
├── usage_purpose
├── area_verified
└── deleted_at

commercial
├── id
├── room_id
├── contract_id
├── tenant_name
├── rent_amount
├── rent_frequency
├── deposit_amount
├── start_date
├── end_date
└── deleted_at
```

#### 业务管理
```sql
applications
├── id
├── applicant_id
├── applicant_type (faculty/student)
├── room_type_wanted
├── reason
├── status (pending/approved/rejected)
├── applied_room_id
├── applied_at
├── reviewed_by
├── reviewed_at
└── deleted_at

allocations
├── id
├── room_id
├── occupant_id
├── occupant_type
├── start_date
├── end_date
├── allocation_type
├── status
└── created_at

contracts
├── id
├── room_id
├── tenant_name
├── tenant_id_card
├── tenant_phone
├── rent_amount
├── rent_frequency
├── deposit_amount
├── start_date
├── end_date
├── status (active/expired/terminated)
├── signed_date
├── contract_file
└── deleted_at

repair_orders
├── id
├── room_id
├── reporter_id
├── title
├── description
├── images (JSON)
├── status (pending/processing/completed/closed)
├── assigned_to
├── priority (low/medium/high/urgent)
├── created_at
├── processed_at
└── completed_at

repair_images
├── id
├── repair_order_id
├── image_path
├── thumbnail_path
└── created_at
```

#### 可视化相关
```sql
floor_plans
├── id
├── scope_type (campus/building/floor)
├── scope_id
├── plan_type (dxf/svg/image)
├── file_path
├── thumbnail_path
├── scale
├── offset_x
├── offset_y
├── view_mode (svg/map/both)
└── created_at

plan_elements
├── id
├── floor_plan_id
├── element_type (wall/door/window/room/furniture)
├── layer_name
├── coordinates (JSON)
├── properties (JSON)
├── source (dxf/manual)
└── created_at

plan_regions
├── id
├── floor_plan_id
├── room_id
├── region_type (polygon/rect)
├── coordinates (JSON)
├── label
└── created_at

dxf_parse_jobs
├── id
├── file_upload_id
├── target_floor_id
├── status (pending/processing/completed/failed)
├── parsed_elements_count
├── error_message
├── created_at
└── completed_at
```

#### 系统数据
```sql
file_uploads
├── id
├── original_name
├── stored_name
├── file_path
├── file_size
├── mime_type
├── uploaded_by
└── created_at

operation_logs
├── id
├── user_id
├── action
├── resource_type
├── resource_id
├── old_value (JSON)
├── new_value (JSON)
├── ip_address
└── created_at

system_config
├── id
├── config_key
├── config_value
├── description
└── updated_at
```

---

## 五、房源可视化技术方案

### 5.1 交互模式

| 视图层级 | 支持模式 |
|----------|----------|
| 校区图 | SVG 模式 ↔ 地图库模式（Leaflet，可切换） |
| 楼栋图 | SVG 模式 |
| 楼层图 | SVG 模式 |
| 房间图 | SVG 模式 |

### 5.2 DXF 解析功能

- 支持上传 DXF 格式文件
- 解析内容：墙体、门窗、房间轮廓、文字标注
- 技术方案：Python + ezdxf 库（独立微服务）

### 5.3 在线绘制工具

- 完整版：绘制墙体、门窗、自定义形状
- 技术选型：Fabric.js

### 5.4 技术组件

| 功能 | 技术组件 |
|------|----------|
| SVG 渲染 | react-svg-pan-zoom |
| 地图库模式 | Leaflet + react-leaflet |
| 在线绘制 | Fabric.js |
| DXF 解析 | Python + ezdxf |

---

## 六、API 设计规范

### 6.1 RESTful 规范

```
GET    /api/v1/campuses          # 获取校区列表
POST   /api/v1/campuses          # 创建校区
GET    /api/v1/campuses/:id      # 获取校区详情
PUT    /api/v1/campuses/:id      # 更新校区
DELETE /api/v1/campuses/:id      # 删除校区

GET    /api/v1/buildings         # 获取楼栋列表（支持 campus_id 过滤）
POST   /api/v1/buildings         # 创建楼栋
...
```

### 6.2 认证方式

- JWT Token 认证
- Token 有效期：2 小时
- Refresh Token：7 天

### 6.3 响应格式

```json
{
  "success": true,
  "data": {},
  "message": "",
  "timestamp": 1709884800000
}
```

---

## 七、开发计划

### 7.1 团队配置（5-6 人）

| 角色 | 人数 | 职责 |
|------|------|------|
| 后端开发 | 2 人 | NestJS API、DXF 解析服务、数据库 |
| 前端开发 | 2 人 | React 业务功能、移动端适配 |
| 前端可视化 | 1 人 | SVG/地图库、在线绘制工具、CAD 解析集成 |
| UI 设计 | 1 人 | 界面设计、原型图 |
| 测试/产品 | 1 人 | 需求、测试用例、质量把控 |

### 7.2 Sprint 计划（14 周）

| Sprint | 周期 | 内容 | 交付物 |
|--------|------|------|--------|
| 1 | 周 1-2 | 项目初始化、用户权限、基础框架 | 可运行的基础框架 |
| 2 | 周 3-4 | 房源管理核心功能 | 房源 CRUD、四级导航 |
| 3 | 周 5-6 | 分配管理 + 合同管理 | 申请分配流程、合同管理 |
| 4 | 周 7-9 | 报修管理 + 统计报表 + DXF 解析 | 报修工单、5 类报表、DXF 服务 |
| 5 | 周 10-12 | 在线绘制 + 可视化 + 移动端 | 可视化模块、移动端适配 |
| 6 | 周 13-14 | 测试、优化、部署 | 测试报告、生产部署 |

---

## 八、Docker 部署配置

### 8.1 服务列表

```yaml
services:
  mysql-master:    # MySQL 主库 (端口 3306)
  mysql-slave:     # MySQL 从库 (端口 3307)
  redis:           # Redis (端口 6379)
  api:             # NestJS 后端 (端口 3000)
  dxf-service:     # Python DXF 解析 (端口 5000)
  web:             # Nginx + 前端 (端口 80)
```

### 8.2 环境变量

```env
# 数据库
MYSQL_ROOT_PASSWORD=his2026_root
MYSQL_DATABASE=his2026
MYSQL_USER=his2026
MYSQL_PASSWORD=his2026_pass

# Redis
REDIS_PASSWORD=his2026_redis

# JWT
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRES_IN=2h
```

---

## 九、文件存储结构

```
/uploads
├── contracts/          # 合同文件
├── floor_plans/        # 平面图
│   ├── campuses/
│   ├── buildings/
│   └── floors/
├── repair_images/      # 报修图片
│   └── thumbnails/
└── dxf_files/          # DXF 源文件
```

---

## 十、后续待确认事项

1. 学校 CAD 图纸的图层命名规范
2. 是否需要对接学校统一身份认证（CAS/OAuth2）
3. 密码策略具体要求
4. 数据统计报表的具体格式要求

---

## 附录

### A. 依赖清单

**前端核心依赖**:
```json
{
  "react": "^18.x",
  "antd": "^5.x",
  "react-router-dom": "^6.x",
  "axios": "^1.x",
  "fabric": "^5.x",
  "react-svg-pan-zoom": "^3.x",
  "leaflet": "^1.x",
  "react-leaflet": "^4.x"
}
```

**后端核心依赖**:
```json
{
  "@nestjs/core": "^10.x",
  "@nestjs/typeorm": "^10.x",
  "typeorm": "^0.3.x",
  "mysql2": "^3.x",
  "@nestjs/jwt": "^10.x",
  "@nestjs/passport": "^10.x",
  "passport": "^0.7.x",
  "passport-jwt": "^4.x",
  "redis": "^4.x"
}
```

**DXF 服务依赖**:
```python
ezdxf==1.1.0
flask==3.0.0
```

### B. 目录结构

```
his2026/
├── apps/
│   ├── web/              # React 前端
│   │   ├── src/
│   │   │   ├── components/
│   │   │   ├── pages/
│   │   │   ├── services/
│   │   │   ├── store/
│   │   │   ├── styles/
│   │   │   ├── utils/
│   │   │   └── visualization/
│   │   └── public/
│   └── api/              # NestJS 后端
│       ├── src/
│       │   ├── modules/
│       │   │   ├── auth/
│       │   │   ├── user/
│       │   │   ├── campus/
│       │   │   ├── building/
│       │   │   ├── room/
│       │   │   ├── allocation/
│       │   │   ├── contract/
│       │   │   ├── repair/
│       │   │   ├── report/
│       │   │   └── visualization/
│       │   ├── common/
│       │   └── config/
│       └── test/
├── services/
│   └── dxf-parser/       # Python DXF 解析服务
├── docker/
│   ├── docker-compose.yml
│   ├── Dockerfile.api
│   ├── Dockerfile.web
│   └── Dockerfile.dxf
├── scripts/
│   └── init-db.sql
└── docs/
    └── plans/
```
