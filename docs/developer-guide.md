# 高校房屋管理信息系统 (HIS2026) - 开发者指南

## 目录
1. [项目架构](#项目架构)
2. [技术栈](#技术栈)
3. [开发环境设置](#开发环境设置)
4. [代码结构](#代码结构)
5. [可视化模块详解](#可视化模块详解)
6. [测试策略](#测试策略)
7. [部署指南](#部署指南)
8. [贡献指南](#贡献指南)

## 项目架构

HIS2026采用前后端分离的微服务架构：

- **前端**: React 18 + Ant Design 5 + TypeScript
- **后端**: NestJS + TypeORM + MySQL 8.0 + Redis
- **可视化**: Fabric.js + Leaflet + DXF解析微服务
- **部署**: Docker Compose + Nginx + Prometheus + Grafana

### 服务组件
- `api`: 主API服务（NestJS）
- `web`: 前端应用（React）
- `dxf-service`: DXF解析微服务（Python Flask）
- `mysql-master`: 主数据库
- `mysql-slave`: 从数据库（读写分离）
- `redis`: 缓存服务
- `prometheus/grafana`: 监控和日志

## 技术栈

### 前端
- **框架**: React 18, TypeScript
- **UI库**: Ant Design 5
- **状态管理**: React Hooks
- **可视化**: Fabric.js, Leaflet
- **测试**: Jest, Playwright
- **构建**: Vite, Webpack

### 后端
- **框架**: NestJS, TypeScript
- **ORM**: TypeORM
- **数据库**: MySQL 8.0 (主从复制)
- **缓存**: Redis
- **认证**: JWT (2小时过期)
- **文件上传**: Multer
- **测试**: Jest, Supertest

### 微服务
- **DXF解析**: Python 3.9, Flask, ezdxf
- **容器化**: Docker, Docker Compose

## 开发环境设置

### 前置要求
- Node.js 18+
- pnpm 8+
- Docker 20+
- Python 3.9+ (可选，用于DXF服务开发)

### 快速启动
```bash
# 克隆项目
git clone <repository-url>
cd his2026

# 安装依赖
pnpm install

# 启动开发环境
pnpm run dev

# 访问应用
# 前端: http://localhost:3001
# API: http://localhost:3000
```

### 环境变量
复制 `.env.example` 到 `.env` 并根据需要修改：

```env
# 数据库
MYSQL_ROOT_PASSWORD=his2026_root
MYSQL_DATABASE=his2026
MYSQL_USER=his2026
MYSQL_PASSWORD=his2026_pass

# Redis
REDIS_PASSWORD=his2026_redis

# JWT
JWT_SECRET=his2026-jwt-secret-change-in-production
JWT_EXPIRES_IN=2h

# 端口
FRONTEND_PORT=3001
API_PORT=3000
```

## 代码结构

```
his2026/
├── apps/
│   ├── api/          # 后端API服务
│   └── web/          # 前端应用
├── services/         # 微服务
│   └── dxf-parser/   # DXF解析服务
├── docker/           # Docker配置
├── docs/             # 文档
├── scripts/          # 脚本
└── uploads/          # 上传文件
```

### 可视化模块结构
```
apps/web/src/
├── components/visualization/
│   ├── FabricView.tsx        # Fabric.js绘图组件
│   ├── SVGView.tsx           # SVG显示组件
│   ├── MapView.tsx           # 地图显示组件
│   ├── NavigationBreadcrumbs.tsx # 导航面包屑
│   └── DXFImporter.tsx       # DXF导入组件
├── pages/visualization/
│   └── Visualization.tsx     # 可视化主页面
├── services/
│   ├── visualization.ts      # 可视化API服务
│   └── dxf.ts               # DXF服务客户端
└── utils/
    ├── dxf-converter.ts      # DXF转换工具
    ├── fabric-to-dxf.ts      # Fabric转DXF工具
    └── dimension-tool.ts     # 尺寸标注工具
```

## 可视化模块详解

### 核心功能

#### 1. 多格式支持
- **SVG模式**: 使用SVG直接渲染
- **地图模式**: 基于Leaflet的地图集成
- **绘制模式**: Fabric.js实时编辑

#### 2. Fabric.js功能
- **元素类型**: 墙体、门、窗、房间、家具
- **交互操作**: 创建、编辑、删除、移动
- **撤销/重做**: 完整的操作历史记录
- **网格吸附**: 精确定位辅助
- **尺寸标注**: 自动显示长度和尺寸

#### 3. DXF双向同步
- **导入**: 解析DXF文件并转换为Fabric对象
- **导出**: 将Fabric对象转换为标准DXF格式
- **图层映射**: 智能识别DXF图层和实体类型

#### 4. 响应式设计
- **桌面**: 完整功能布局
- **平板**: 优化的触摸交互
- **手机**: 简化的移动端体验

### API接口

#### 可视化数据API
- `GET /visualization/data/:scopeType/:scopeId` - 获取可视化数据
- `POST /visualization/data` - 创建可视化数据
- `PUT /visualization/data/:id` - 更新可视化数据
- `DELETE /visualization/data/:id` - 删除可视化数据

#### 平面图元素API
- `GET /visualization/elements/:planId` - 获取平面图元素
- `POST /visualization/elements` - 创建单个元素
- `POST /visualization/elements/batch` - 批量创建元素

#### 平面图区域API
- `GET /visualization/regions/:planId` - 获取平面图区域
- `POST /visualization/regions` - 创建单个区域
- `POST /visualization/regions/batch` - 批量创建区域

#### DXF导出API
- `POST /visualization/dxf/export` - 导出DXF文件

## 测试策略

### 测试类型
- **单元测试**: 组件、工具函数、服务
- **集成测试**: API接口、模块集成
- **E2E测试**: 端到端用户工作流

### 测试命令
```bash
# 运行所有测试
pnpm run test

# 单元测试
pnpm run test:unit

# 集成测试  
pnpm run test:integration

# E2E测试
pnpm run test:e2e
```

### 测试覆盖
- **FabricView组件**: 工具选择、撤销/重做、导出功能
- **DXF转换工具**: 格式转换、数据验证
- **后端服务**: CRUD操作、业务逻辑
- **E2E工作流**: DXF导入→编辑→保存→导出

## 部署指南

### Docker Compose部署
```bash
# 构建镜像
pnpm run docker:build

# 启动服务
pnpm run docker:up

# 停止服务
pnpm run docker:down
```

### 生产环境配置
- **SSL**: 配置Nginx SSL证书
- **备份**: 定期MySQL和文件备份
- **监控**: Prometheus + Grafana监控
- **日志**: Fluentd日志收集
- **安全**: 防火墙、入侵检测

### 环境变量（生产）
```env
# 必须更改默认值
JWT_SECRET=your-secure-random-secret
MYSQL_ROOT_PASSWORD=your-secure-password
MYSQL_PASSWORD=your-secure-password
REDIS_PASSWORD=your-secure-password
```

## 贡献指南

### 代码规范
- **命名**: snake_case (数据库), camelCase (代码)
- **提交**: 语义化提交信息
- **测试**: 新功能必须包含测试
- **文档**: 更新相关文档

### 开发流程
1. Fork 仓库
2. 创建特性分支
3. 实现功能和测试
4. 提交PR
5. 代码审查
6. 合并到main

### Issue模板
- **Bug报告**: 包含重现步骤、环境信息
- **功能请求**: 描述用例和需求
- **问题咨询**: 详细描述问题场景

---

*本文档版本: 1.0.0*
*最后更新: 2026-03-11*