# 独立地图 API 服务 - 设计方案

**创建日期**: 2026-03-12  
**版本**: 1.0  
**状态**: 待实施

---

## 一、项目概述

### 1.1 项目背景

开发一个独立的地图 API 服务，为 HIS2026 房屋管理系统及其他学校系统提供统一的地图服务，支持多地图源聚合（OpenStreetMap、高德、Google 等）。

### 1.2 目标

- 统一代理多个地图源，避免前端直接暴露 API Key
- 提供瓦片代理服务（多源聚合）
- 提供地理编码/逆地理编码服务
- 提供路径规划、热力图等高级功能
- 支持 HIS2026 及其他学校系统调用

### 1.3 部署环境

- 与 HIS2026 同一内网机器（不同容器）
- Docker 容器化部署
- 支持横向扩展

---

## 二、技术架构

### 2.1 技术栈选型

| 层级 | 技术选型 |
|------|----------|
| 框架 | Fastify + TypeScript |
| 缓存 | Redis (瓦片缓存、地理编码缓存) |
| 数据库 | SQLite/PostgreSQL (配置和日志) |
| 地图源 | OpenStreetMap (免费) + 高德 (国内精准) + Google (国际) |
| 部署 | Docker + Docker Compose |

### 2.2 架构图

```
┌─────────────────────────────────────────────────────────────┐
│                    独立地图 API 服务                          │
│                   (端口 4000)                                │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │  瓦片代理   │  │  地理编码   │  │    路径规划         │  │
│  │  /tiles/*   │  │  /geocode/* │  │    /routes          │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │  热力图     │  │  地图搜索   │  │    统计报表         │  │
│  │  /heatmap   │  │  /search    │  │    /stats           │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
│                              │                               │
│                              ▼                               │
│              ┌───────────────────────────────┐               │
│              │          Redis 缓存            │               │
│              │  - 瓦片缓存 (Tile Cache)       │               │
│              │  - 地理编码缓存                │               │
│              │  - 路径规划缓存                │               │
│              └───────────────────────────────┘               │
│                              │                               │
│                              ▼                               │
│    ┌─────────────┬──────────────┬─────────────────────┐     │
│    │             │              │                     │     │
│    ▼             ▼              ▼                     ▼     │
│ OpenStreetMap  高德地图     Google Maps          CartoDB   │
│  (免费瓦片)    (国内精准)    (国际校区)           (深色模式) │
│                                                                  │
└─────────────────────────────────────────────────────────────┘
                               │
                               │ 内网调用
                               ▼
┌──────────────────────────────────────────────────────────────┐
│                         调用方                                │
│  ┌──────────────────┐  ┌──────────────────┐                 │
│  │  HIS2026 前端     │  │  HIS2026 后端     │                 │
│  │  (Leaflet 地图)   │  │  (地理编码)       │                 │
│  └──────────────────┘  └──────────────────┘                 │
└──────────────────────────────────────────────────────────────┘
```

---

## 三、功能模块

### 3.1 模块划分

| 模块 | 功能描述 |
|------|----------|
| 瓦片代理模块 | 代理多个地图源的瓦片，支持智能切换 |
| 地理编码模块 | 地址↔GPS 坐标转换 |
| 路径规划模块 | 两点/多点路径规划，支持躲避拥堵 |
| 热力图模块 | 基于数据生成热力图瓦片 |
| 搜索模块 | POI 搜索、地址搜索 |
| 统计模块 | API 调用统计、配额管理 |

### 3.2 地图源配置

| 地图源 | 用途 | 优先级 | 备注 |
|--------|------|--------|------|
| OpenStreetMap | 默认瓦片 | 1 | 免费，无限制 |
| CartoDB | 深色模式瓦片 | 2 | 免费，美观 |
| 高德地图 | 国内精准地图 | 3 | 需要 API Key |
| Google Maps | 国际校区地图 | 4 | 需要 API Key |

---

## 四、API 设计

### 4.1 瓦片代理接口

```
# 获取地图瓦片
GET /tiles/{z}/{x}/{y}.png
  Query: 
    - source: 地图源 (osm/amap/google/carto, 默认 osm)
    - style: 样式 (standard/dark/voyager, 默认 standard)
  Response: PNG 图片 (Content-Type: image/png)
  Cache: 7 天

# 获取矢量瓦片 (可选)
GET /tiles/{z}/{x}/{y}.mvt
  Query: - source
  Response: Mapbox Vector Tile
```

### 4.2 地理编码接口

```
# 逆地理编码 (GPS→地址)
GET /geocode/reverse
  Query:
    - lat: 纬度 (必填)
    - lng: 经度 (必填)
    - source: 数据源 (amap/osm, 默认 amap)
  Response:
    {
      "success": true,
      "data": {
        "formattedAddress": "北京市海淀区中关村大街 1 号",
        "province": "北京市",
        "city": "北京市",
        "district": "海淀区",
        "street": "中关村大街",
        "streetNumber": "1 号",
        "adcode": "110108"
      }
    }

# 地理编码 (地址→GPS)
GET /geocode/search
  Query:
    - address: 地址 (必填)
    - city: 城市限定 (可选)
  Response:
    {
      "success": true,
      "data": {
        "latitude": 39.988,
        "longitude": 116.312,
        "confidence": 0.95,
        "matches": [...]
      }
    }
```

### 4.3 路径规划接口

```
# 两点路径规划
POST /routes
  Body:
    {
      "start": [39.9, 116.4],
      "end": [39.95, 116.5],
      "mode": "driving",  // driving/walking/cycling
      "waypoints": []     // 可选途经点
    }
  Response:
    {
      "success": true,
      "data": {
        "distance": 12500,      // 距离 (米)
        "duration": 1800,       // 时间 (秒)
        "geometry": "encoded_polyline",
        "steps": [...]
      }
    }

# 多点路径规划 (TSP 优化，用于报修派单)
POST /routes/optimize
  Body:
    {
      "start": [39.9, 116.4],
      "end": [39.95, 116.5],
      "waypoints": [
        [39.92, 116.42],
        [39.93, 116.43],
        [39.94, 116.44]
      ],
      "optimize": true  // 是否优化顺序
    }
  Response:
    {
      "success": true,
      "data": {
        "optimizedWaypoints": [1, 0, 2],  // 优化后的顺序
        "totalDistance": 8500,
        "totalDuration": 1200,
        "routes": [...]
      }
    }
```

### 4.4 热力图接口

```
# 生成热力图瓦片
GET /heatmap/{z}/{x}/{y}.png
  Query:
    - data: 数据点 JSON 字符串 (可选)
    - dataUrl: 数据 URL (可选，从 URL 获取数据)
    - radius: 热力半径 (默认 20)
    - intensity: 强度 (默认 0.5)
  Response: PNG 图片 (透明背景热力图)

# 数据驱动热力图 (POST)
POST /heatmap/{z}/{x}/{y}.png
  Body:
    {
      "points": [
        { "lat": 39.9, "lng": 116.4, "value": 10 },
        { "lat": 39.91, "lng": 116.41, "value": 20 }
      ],
      "options": { "radius": 20, "intensity": 0.5 }
    }
  Response: PNG 图片
```

### 4.5 搜索接口

```
# POI 搜索
GET /search/poi
  Query:
    - keyword: 关键词 (必填)
    - lat: 中心点纬度 (可选)
    - lng: 中心点经度 (可选)
    - radius: 搜索半径 (米，默认 1000)
    - type: POI 类型 (可选)
  Response:
    {
      "success": true,
      "data": {
        "pois": [
          {
            "id": "poi_123",
            "name": "中关村大厦",
            "latitude": 39.988,
            "longitude": 116.312,
            "address": "中关村大街 1 号",
            "type": "office",
            "distance": 150
          }
        ]
      }
    }

# 地址搜索 (带建议)
GET /search/suggest
  Query: - keyword
  Response: { "suggestions": ["地址 1", "地址 2", ...] }
```

### 4.6 统计接口

```
# API 调用统计
GET /stats/overview
  Query: - start_date - end_date
  Response:
    {
      "totalRequests": 100000,
      "uniqueClients": 5,
      "cacheHitRate": 0.85,
      "avgResponseTime": 45,
      "byEndpoint": {
        "/tiles": 80000,
        "/geocode/reverse": 10000,
        "/routes": 5000,
        "/heatmap": 5000
      }
    }

# 配额查询
GET /stats/quota
  Response:
    {
      "dailyLimit": 1000000,
      "usedToday": 15000,
      "remaining": 985000
    }
```

---

## 五、数据库设计

```sql
-- 地图源配置表
map_sources
├── id                          VARCHAR(36) PK
├── name                        VARCHAR(50)        -- 源名称
├── code                        VARCHAR(20) UNIQUE -- osm/amap/google/carto
├── type                        ENUM('tile', 'geocode', 'route')
├── base_url                    VARCHAR(500)
├── api_key                     VARCHAR(255)       -- 加密存储
├── enabled                     BOOLEAN DEFAULT true
├── priority                    INT DEFAULT 0      -- 优先级 (数字越小优先级越高)
├── rate_limit                  INT                -- 每分钟请求限制
├── daily_limit                 INT                -- 每日请求限制
└── updated_at                  DATETIME

-- API 调用日志表
api_logs
├── id                          VARCHAR(36) PK
├── endpoint                    VARCHAR(100)
├── client_ip                   VARCHAR(50)
├── request_params              JSON
├── response_status             INT
├── response_time_ms            INT
├── cache_hit                   BOOLEAN DEFAULT false
├── map_source_used             VARCHAR(20)
├── error_message               TEXT
└── created_at                  DATETIME

-- 客户端配置表 (用于管理调用方)
api_clients
├── id                          VARCHAR(36) PK
├── name                        VARCHAR(100)       -- 客户端名称 (如 HIS2026)
├── api_key                     VARCHAR(64) UNIQUE
├── allowed_ips                 JSON               -- 允许 IP 列表
├── daily_quota                 INT DEFAULT 100000
├── rate_limit                  INT DEFAULT 100    -- 每分钟请求限制
├── enabled                     BOOLEAN DEFAULT true
├── last_used_at                DATETIME
└── created_at                  DATETIME

-- 瓦片缓存表 (如果使用数据库缓存)
tile_cache
├── key                         VARCHAR(100) PK    -- z/x/y/source
├── z                           INT
├── x                           INT
├── y                           INT
├── source                      VARCHAR(20)
├── data                        BLOB               -- PNG 数据
├── content_type                VARCHAR(50)
├── etag                        VARCHAR(64)
├── expires_at                  DATETIME
└── created_at                  DATETIME
```

---

## 六、缓存策略

### 6.1 Redis 缓存键设计

```
# 瓦片缓存
tile:{source}:{z}:{x}:{y}  ->  Buffer (PNG 数据)
TTL: 7 天

# 地理编码缓存
geocode:forward:{address}    ->  JSON { lat, lng, confidence }
TTL: 30 天

geocode:reverse:{lat}:{lng}  ->  JSON { address, components }
TTL: 30 天

# 路径规划缓存
route:{start_lng}:{start_lat}:{end_lng}:{end_lat}:{mode}  ->  JSON
TTL: 1 小时

# API 限流计数
rate:{client_ip}:{endpoint}:{minute}  ->  INT (计数器)
TTL: 1 分钟

# 客户端配额计数
quota:{client_id}:{date}  ->  INT (今日已用配额)
TTL: 2 天
```

### 6.2 缓存命中率优化

| 缓存类型 | 预期命中率 | 优化策略 |
|----------|------------|----------|
| 瓦片缓存 | 95%+ | 预加载热门区域瓦片 |
| 地理编码 | 80%+ | 常见地址预缓存 |
| 路径规划 | 60%+ | 热门路线缓存 |

---

## 七、限流与配额

### 7.1 限流策略

```typescript
// 多层限流
const rateLimits = {
  // 全局限流
  global: {
    requestsPerMinute: 10000,
    requestsPerDay: 10000000
  },
  
  // 客户端限流 (每个调用方)
  client: {
    requestsPerMinute: 1000,
    requestsPerDay: 1000000
  },
  
  // IP 限流 (防止滥用)
  ip: {
    requestsPerMinute: 100,
    requestsPerDay: 10000
  },
  
  // 地图源限流 (第三方 API)
  source: {
    amap: { requestsPerMinute: 500, requestsPerDay: 500000 },
    google: { requestsPerMinute: 100, requestsPerDay: 100000 }
  }
}
```

### 7.2 超限响应

```json
// 429 Too Many Requests
{
  "success": false,
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "请求频率超限",
    "retryAfter": 60  // 建议重试时间 (秒)
  }
}

// 配额用尽
{
  "success": false,
  "error": {
    "code": "QUOTA_EXHAUSTED",
    "message": "今日配额已用尽",
    "resetAt": "2026-03-13T00:00:00Z"
  }
}
```

---

## 八、Docker 部署配置

### 8.1 docker-compose.yml

```yaml
version: '3.8'

services:
  map-api:
    build:
      context: ../../services/map-api
      dockerfile: Dockerfile
    container_name: map-api
    ports:
      - "4000:3000"
    environment:
      - NODE_ENV=production
      - REDIS_HOST=redis
      - REDIS_PORT=6379
      - REDIS_PASSWORD=map_redis_password
      - OSM_TILE_URL=https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png
      - AMAP_KEY=your_amap_key
      - GOOGLE_KEY=your_google_key
      - CARTO_TILE_URL=https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png
      - CACHE_TTL_TILES=604800
      - CACHE_TTL_GEOCODE=2592000
      - LOG_LEVEL=info
    depends_on:
      - redis
    networks:
      - his2026-network
    restart: always
    healthcheck:
      test: ["CMD", "wget", "-q", "--spider", "http://localhost:3000/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  redis:
    image: redis:7-alpine
    container_name: map-redis
    command: redis-server --requirepass map_redis_password --appendonly yes
    volumes:
      - map_redis_data:/data
    networks:
      - his2026-network
    restart: always

volumes:
  map_redis_data:

networks:
  his2026-network:
    external: true
```

### 8.2 Dockerfile

```dockerfile
FROM node:18-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY src ./src
COPY tsconfig.json ./
RUN npm run build

FROM node:18-alpine

WORKDIR /app
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY package.json ./

ENV NODE_ENV=production
EXPOSE 3000

CMD ["node", "dist/main.js"]
```

---

## 九、目录结构

```
services/map-api/
├── src/
│   ├── main.ts                    # 入口文件
│   ├── config/
│   │   ├── index.ts               # 配置管理
│   │   └── map-sources.ts         # 地图源配置
│   ├── modules/
│   │   ├── tiles/
│   │   │   ├── tiles.controller.ts
│   │   │   ├── tiles.service.ts
│   │   │   └── tile-cache.service.ts
│   │   ├── geocode/
│   │   │   ├── geocode.controller.ts
│   │   │   ├── geocode.service.ts
│   │   │   └── geocode-cache.service.ts
│   │   ├── routes/
│   │   │   ├── routes.controller.ts
│   │   │   └── routes.service.ts
│   │   ├── heatmap/
│   │   │   ├── heatmap.controller.ts
│   │   │   └── heatmap.service.ts
│   │   ├── search/
│   │   │   ├── search.controller.ts
│   │   │   └── search.service.ts
│   │   └── stats/
│   │       ├── stats.controller.ts
│   │       └── stats.service.ts
│   ├── common/
│   │   ├── decorators/
│   │   │   └── rate-limit.decorator.ts
│   │   ├── filters/
│   │   │   └── http-exception.filter.ts
│   │   ├── guards/
│   │   │   └── api-key.guard.ts
│   │   └── interceptors/
│   │       ├── cache.interceptor.ts
│   │       └── logging.interceptor.ts
│   └── utils/
│       ├── redis.ts
│       └── logger.ts
├── test/
│   ├── tiles.e2e-spec.ts
│   └── geocode.e2e-spec.ts
├── Dockerfile
├── package.json
└── tsconfig.json
```

---

## 十、HIS2026 集成方案

### 10.1 前端集成 (Leaflet)

```typescript
// apps/web/src/config/map.ts
export const MAP_CONFIG = {
  tileUrl: `${import.meta.env.VITE_MAP_API_BASE}/tiles/{z}/{x}/{y}.png`,
  attribution: '© HIS2026 Map Service',
  maxZoom: 19
}

// apps/web/src/components/MapView/LeafletMapView.tsx
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'

export function LeafletMapView({ posts }: { posts: Post[] }) {
  return (
    <MapContainer center={[39.9, 116.4]} zoom={13}>
      <TileLayer
        url={MAP_CONFIG.tileUrl}
        attribution={MAP_CONFIG.attribution}
      />
      {posts.map(post => (
        <Marker 
          key={post.id} 
          position={[post.gpsLat, post.gpsLng]}
        >
          <Popup>{post.title}</Popup>
        </Marker>
      ))}
    </MapContainer>
  )
}
```

### 10.2 后端集成 (地理编码)

```typescript
// apps/api/src/services/geocoding.service.ts
@Injectable()
export class GeocodingService {
  private readonly mapApiBase = process.env.MAP_API_BASE

  async reverseGeocode(lat: number, lng: number) {
    const res = await fetch(
      `${this.mapApiBase}/geocode/reverse?lat=${lat}&lng=${lng}`
    )
    const data = await res.json()
    return data.data
  }
}
```

### 10.3 环境变量配置

```env
# apps/api/.env
MAP_API_BASE=http://map-api:3000

# apps/web/.env
VITE_MAP_API_BASE=http://map-api:3000

# services/map-api/.env
REDIS_HOST=redis
REDIS_PORT=6379
AMAP_KEY=your_amap_key
GOOGLE_KEY=your_google_key
```

---

## 十一、实施计划

### 阶段一：核心功能（2 周）

| 周次 | 任务 | 交付物 |
|------|------|--------|
| 周 1 | 项目初始化 + 瓦片代理 | 可运行的瓦片服务 |
| 周 1 | Redis 缓存集成 | 瓦片缓存功能 |
| 周 2 | 地理编码/逆地理编码 | 地址解析功能 |
| 周 2 | 限流与配额管理 | API 限流功能 |

### 阶段二：增强功能（1 周）

| 周次 | 任务 | 交付物 |
|------|------|--------|
| 周 3 | 路径规划 | 两点/多点路径规划 |
| 周 3 | 热力图 | 数据驱动热力图 |
| 周 3 | 搜索功能 | POI 搜索、地址建议 |

### 阶段三：HIS2026 集成（1 周）

| 周次 | 任务 | 交付物 |
|------|------|--------|
| 周 4 | HIS2026 前端集成 | Leaflet 地图组件 |
| 周 4 | HIS2026 后端集成 | 地理编码服务调用 |
| 周 4 | 联调测试 | 完整功能测试 |

---

## 十二、性能指标

| 指标 | 目标值 |
|------|--------|
| 瓦片响应时间 (缓存命中) | < 10ms |
| 瓦片响应时间 (缓存未命中) | < 500ms |
| 地理编码响应时间 | < 200ms |
| 路径规划响应时间 | < 1000ms |
| 缓存命中率 | > 85% |
| 服务可用性 | > 99.9% |

---

## 十三、安全考虑

### 13.1 API Key 管理

- 客户端通过 API Key 认证
- API Key 通过环境变量配置，不硬编码
- 支持 IP 白名单限制

### 13.2 第三方 API Key 保护

- 第三方 API Key 存储在服务器端
- 前端只能通过本服务间接调用
- 对第三方 API 调用频率进行限制

### 13.3 数据安全

- 所有内网通信使用 HTTP (可选升级为 HTTPS)
- 敏感配置使用加密存储
- 定期备份 Redis 数据

---

## 十四、监控与告警

### 14.1 监控指标

- 请求量 (QPS)
- 响应时间 (P50/P95/P99)
- 缓存命中率
- 错误率
- 第三方 API 调用量

### 14.2 告警规则

| 指标 | 阈值 | 告警方式 |
|------|------|----------|
| 错误率 | > 5% | 邮件 + 短信 |
| 响应时间 P95 | > 2s | 邮件 |
| 缓存命中率 | < 70% | 邮件 |
| 第三方 API 配额 | > 80% | 邮件 |

---

## 十五、后续扩展

### 15.1 可选功能

- [ ] 3D 地形图支持
- [ ] 实时路况集成
- [ ] 室内地图支持
- [ ] 自定义地图样式编辑器
- [ ] 轨迹记录与分析

### 15.2 扩展建议

1. 当调用量增长时，可增加瓦片缓存集群
2. 当需要更高精度时，可接入更多商业地图源
3. 可考虑使用 Mapbox GL 提供矢量瓦片服务

---

*文档版本：1.0*  
*最后更新：2026-03-12*
