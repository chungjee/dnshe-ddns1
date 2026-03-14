# 高校房屋管理信息系统 (HIS2026)

一套面向高校的房屋管理信息系统，用于管理学校的教职工周转房/福利房、学生宿舍、办公用房和商业用房。

## 技术栈

### 前端
- React 18 + TypeScript
- Ant Design 5
- Vite 5
- Zustand (状态管理)
- React Router 6
- Fabric.js (可视化绘图)
- Leaflet (地图)

### 后端
- NestJS 10
- TypeORM
- MySQL 8.0
- Redis
- JWT 认证

### DXF 解析服务
- Python 3.11
- Flask
- ezdxf

### 部署
- Docker + Docker Compose
- Nginx

## 项目结构

```
his2026/
├── apps/
│   ├── api/              # NestJS 后端 API
│   └── web/              # React 前端
├── services/
│   └── dxf-parser/       # DXF 解析 Python 服务
├── docker/               # Docker 配置文件
├── scripts/              # 数据库脚本
├── docs/
│   └── plans/            # 设计文档
└── uploads/              # 上传文件存储
```

## 快速开始

### 环境要求
- Node.js >= 18
- pnpm >= 8
- Docker & Docker Compose
- MySQL 8.0 (可选，或使用 Docker)

### 1. 安装依赖

```bash
pnpm install
```

### 2. 配置环境变量

```bash
# 复制环境变量示例文件
cp docker/.env.example docker/.env
cp apps/api/.env.example apps/api/.env
```

### 3. 使用 Docker 启动（推荐）

```bash
# 启动所有服务
pnpm docker:up

# 查看日志
docker-compose -f docker/docker-compose.yml logs -f

# 停止服务
pnpm docker:down
```

### 4. 本地开发

```bash
# 启动数据库和 Redis
docker-compose -f docker/docker-compose.yml up -d mysql-master redis

# 启动后端 API (端口 30000)
pnpm dev:api

# 启动前端 (端口 1159)
pnpm dev:web

# 或同时启动前后端
pnpm dev
```

## 访问地址

 - 前端：http://localhost:1159
 - 后端 API：http://localhost:30000
 - API 文档：http://localhost:30000/docs
- DXF 服务：http://localhost:5001

## 默认账号

- 用户名：admin
- 密码：admin123

## 主要功能

### 房源管理
- 多校区四级结构（校区 - 楼栋 - 楼层 - 房间）
- 四类房屋管理（教职工住房、学生宿舍、办公用房、商业用房）
- 房间状态管理

### 业务管理
- 在线申请与分配
- 合同管理（签约、到期提醒）
- 报修工单管理

### 房源可视化
- DXF 文件解析
- SVG 交互模式
- 地图库模式（Leaflet）
- 在线绘制工具

### 统计报表
- 房源利用率统计
- 收入统计
- 报修工单统计
- 合同到期提醒
- 人员住房情况统计

## 开发计划

| Sprint | 周期 | 内容 |
|--------|------|------|
| 1 | 周 1-2 | 项目初始化、用户权限、基础框架 |
| 2 | 周 3-4 | 房源管理核心功能 |
| 3 | 周 5-6 | 分配管理 + 合同管理 |
| 4 | 周 7-9 | 报修管理 + 统计报表 + DXF 解析 |
| 5 | 周 10-12 | 在线绘制 + 可视化 + 移动端适配 |
| 6 | 周 13-14 | 测试、优化、部署 |

## 许可证

MIT License
