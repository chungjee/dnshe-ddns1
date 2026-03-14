# CAS 统一认证中心 - 设计方案

**创建日期**: 2026-03-12  
**版本**: 1.0  
**状态**: 待实施

---

## 一、项目概述

### 1.1 项目背景

为 HIS2026 房屋管理系统及学校其他系统设计一个轻量级 CAS（Central Authentication Service）统一认证中心，实现单点登录（SSO）和统一用户管理。

### 1.2 目标

- 提供标准 CAS 协议认证服务（兼容 CAS 1.0/2.0/3.0）
- 统一用户管理，支持多角色权限
- 支持单点登录（SSO）和单点登出（SLO）
- 提供审计日志和统计报表
- 可选对接学校 LDAP/AD（后续扩展）

### 1.3 部署环境

- 与 HIS2026 同一内网机器（不同容器）
- Docker 容器化部署
- 支持横向扩展

---

## 二、技术架构

### 2.1 技术栈选型

| 层级 | 技术选型 |
|------|----------|
| 框架 | NestJS + TypeScript |
| 数据库 | MySQL 8.0 |
| 缓存 | Redis (存储 TGT/ST) |
| 协议 | CAS 1.0/2.0/3.0 |
| 部署 | Docker + Docker Compose |

### 2.2 架构图

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    CAS 认证中心 (独立服务)                               │
│                     (端口 8080)                                          │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  ┌──────────────────────────────────────────────────────────────────┐   │
│  │                    CAS Server (NestJS)                            │   │
│  │   ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐  │   │
│  │   │  CAS 协议   │  │  用户管理   │  │    LDAP/AD 同步        │  │   │
│  │   │  登录/登出  │  │  CRUD       │  │    (可选)              │  │   │
│  │   └─────────────┘  └─────────────┘  └─────────────────────────┘  │   │
│  │   ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐  │   │
│  │   │  Token 管理  │  │  权限管理   │  │    审计日志            │  │   │
│  │   │  TGT/ST     │  │  角色/菜单   │  │    登录记录            │  │   │
│  │   └─────────────┘  └─────────────┘  └─────────────────────────┘  │   │
│  └──────────────────────────────────────────────────────────────────┘   │
│                              │                                           │
│                              ▼                                           │
│                    ┌──────────────────┐                                 │
│                    │  Redis           │                                 │
│                    │  (TGT/ST 缓存)    │                                 │
│                    └──────────────────┘                                 │
│                              │                                           │
│                              ▼                                           │
│                    ┌──────────────────┐                                 │
│                    │     MySQL         │                                 │
│                    │   (cas_users)    │                                 │
│                    └──────────────────┘                                 │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
         │                              │
         │ CAS 协议回调                 │ CAS 协议回调
         ▼                              ▼
┌──────────────────┐          ┌──────────────────┐
│   HIS2026 房产系统 │          │   其他学校系统    │
│   (http://...:3001)│          │   (未来扩展)      │
│   redirect_uri    │          │                  │
└──────────────────┘          └──────────────────┘
```

---

## 三、CAS 认证流程

### 3.1 标准登录流程

```
┌─────────┐     ┌─────────┐     ┌─────────────┐     ┌─────────────┐
│  用户   │     │HIS2026  │     │CAS 认证中心  │     │  用户数据库  │
│  浏览器 │     │  前端   │     │  (Server)   │     │             │
└────┬────┘     └────┬────┘     └──────┬──────┘     └──────┬──────┘
     │               │                  │                   │
     │ 1. 访问系统    │                  │                   │
     │──────────────>│                  │                   │
     │               │                  │                   │
     │               │ 2. 未登录，重定向到 CAS                │
     │               │─────────────────>│                   │
     │               │ 302 Location:    │                   │
     │               │ /cas/login?      │                   │
     │               │ service=http://  │                   │
     │<──────────────│                  │                   │
     │               │                  │                   │
     │ 3. 访问 CAS 登录页│                  │                   │
     │─────────────────────────────────>│                   │
     │               │                  │                   │
     │ 4. 输入账号密码 │                  │                   │
     │─────────────────────────────────>│                   │
     │               │                  │                   │
     │               │                  │ 5. 验证用户         │
     │               │                  │──────────────────>│
     │               │                  │                   │
     │               │                  │ 6. 验证成功         │
     │               │                  │<──────────────────│
     │               │                  │                   │
     │               │                  │ 7. 创建 TGT (Session) │
     │               │                  │                   │
     │               │ 8. 重定向回服务，带 ST Ticket          │
     │               │<─────────────────│                   │
     │<──────────────│                  │                   │
     │               │                  │                   │
     │ 9. 用 ST 向 CAS 验证│                  │                   │
     │─────────────────────────────────>│                   │
     │               │                  │                   │
     │               │ 10. 返回用户信息   │                   │
     │               │<─────────────────│                   │
     │               │                  │                   │
     │               │ 11. 生成 JWT，完成登录│                 │
     │<──────────────│                  │                   │
```

### 3.2 Ticket 类型说明

| Ticket 类型 | 名称 | 说明 | 有效期 |
|------------|------|------|--------|
| **TGT** | Ticket Granting Ticket | CAS 服务器会话凭证（Cookie） | 2 小时 |
| **ST** | Service Ticket | 一次性服务票据（URL 参数） | 10 秒或一次使用 |

---

## 四、数据库设计

```sql
-- CAS 用户表
cas_users
├── id                          VARCHAR(36) PK
├── cas_id                      VARCHAR(50) UNIQUE  -- CAS 唯一标识
├── username                    VARCHAR(50) UNIQUE  -- 学号/工号
├── password_hash               VARCHAR(255)        -- 密码哈希
├── real_name                   VARCHAR(100)        -- 真实姓名
├── email                       VARCHAR(100)        -- 邮箱
├── phone                       VARCHAR(20)         -- 手机号
├── user_type                   ENUM('faculty', 'student', 'staff') -- 用户类型
├── department_id               VARCHAR(36)         -- 部门 ID
├── department_name             VARCHAR(100)        -- 部门名称
├── student_id                  VARCHAR(50)         -- 学号（学生用）
├── employee_id                 VARCHAR(50)         -- 工号（教职工用）
├── gender                      ENUM('male', 'female', 'other')
├── id_card                     VARCHAR(20)         -- 身份证号（加密存储）
├── avatar_url                  VARCHAR(500)        -- 头像
├── status                      ENUM('active', 'locked', 'disabled') DEFAULT 'active'
├── last_login_at               DATETIME
├── last_login_ip               VARCHAR(50)
├── password_changed_at         DATETIME
├── created_at                  DATETIME
└── updated_at                  DATETIME

-- CAS 会话表（TGT 存储，使用 Redis 时可省略）
cas_sessions
├── id                          VARCHAR(36) PK
├── tgt                         VARCHAR(100) UNIQUE -- TGT Ticket
├── cas_user_id                 VARCHAR(36) FK
├── session_data                JSON                -- 会话数据
├── expires_at                  DATETIME
├── created_at                  DATETIME
└── updated_at                  DATETIME

-- CAS 服务票据表（ST 存储，使用 Redis 时可省略）
cas_service_tickets
├── id                          VARCHAR(36) PK
├── st                          VARCHAR(100) UNIQUE -- ST Ticket
├── cas_user_id                 VARCHAR(36) FK
├── service                     VARCHAR(500)        -- 回调服务地址
├── used                        BOOLEAN DEFAULT false
├── expires_at                  DATETIME
├── created_at                  DATETIME
└── used_at                     DATETIME

-- CAS 服务注册表（可信服务）
cas_services
├── id                          VARCHAR(36) PK
├── name                        VARCHAR(100)        -- 服务名称
├── service_id                  VARCHAR(100) UNIQUE -- 服务标识
├── base_url                    VARCHAR(500)        -- 服务基础 URL
├── callback_url                VARCHAR(500)        -- 回调 URL
├── logout_callback_url         VARCHAR(500)        -- 登出回调 URL
├── allowed_ip_ranges           JSON                -- 允许 IP 范围
├── status                      ENUM('active', 'inactive')
├── attributes                  JSON                -- 返回用户属性配置
├── created_at                  DATETIME
└── updated_at                  DATETIME

-- CAS 审计日志表
cas_audit_logs
├── id                          VARCHAR(36) PK
├── event_type                  ENUM('login_success', 'login_failure', 'logout', 'ticket_validate', 'service_access')
├── cas_user_id                 VARCHAR(36)
├── username                    VARCHAR(50)
├── service                     VARCHAR(500)
├── ip_address                  VARCHAR(50)
├── user_agent                  VARCHAR(500)
├── request_params              JSON
├── response_status             VARCHAR(20)
├── error_message               TEXT
├── created_at                  DATETIME
└── indexed_at                  DATETIME

-- CAS 用户属性表（扩展属性）
cas_user_attributes
├── id                          VARCHAR(36) PK
├── cas_user_id                 VARCHAR(36) FK
├── attribute_key               VARCHAR(50)
├── attribute_value             TEXT
├── is_public                   BOOLEAN DEFAULT false  -- 是否对服务公开
└── created_at                  DATETIME

-- CAS 角色表
cas_roles
├── id                          VARCHAR(36) PK
├── name                        VARCHAR(50)           -- 角色名称
├── code                        VARCHAR(50) UNIQUE    -- 角色代码
├── description                 TEXT
├── permissions                 JSON                  -- 权限列表
├── created_at                  DATETIME
└── updated_at                  DATETIME

-- CAS 用户角色关联表
cas_user_roles
├── id                          VARCHAR(36) PK
├── cas_user_id                 VARCHAR(36) FK
├── role_id                     VARCHAR(36) FK
├── created_at                  DATETIME
└── updated_at                  DATETIME
```

---

## 五、API 设计

### 5.1 CAS 认证接口

```
# ============ 认证接口 ============

# 1. CAS 登录页（浏览器访问）
GET /cas/login
  Query: ?service={回调地址}
  Response: HTML 登录页面

# 2. 提交登录表单
POST /cas/login
  Body: { username, password, service }
  Response: 302 重定向到 service?ticket=ST-xxx

# 3. CAS 登出
GET /cas/logout
  Query: ?service={可选，登出后跳转地址}
  Response: 302 重定向

# 4. 单点登出回调（服务端调用）
POST /cas/logout/callback
  Body: { logoutRequest: XML }
  Response: 成功/失败

# ============ Ticket 验证接口 ============

# 5. 验证 ST Ticket（CAS 2.0 标准）
GET /cas/serviceValidate
  Query: { ticket, service }
  Response: XML (CAS 协议标准格式)

# 6. 验证 ST Ticket（REST API）
POST /cas/v1/tickets/{ticket}
  Body: { service }
  Response: JSON { user: {...}, attributes: {...} }

# 7. 验证 TGT（获取 ST）
POST /cas/v1/tickets
  Body: { username, password }
  Response: { tgt: 'TGT-xxx' }

POST /cas/v1/tickets/{tgt}
  Body: { service }
  Response: ST-xxx

# ============ 用户管理接口 ============

# 8. 创建用户（管理员）
POST /api/users
  Body: { username, password, real_name, email, ... }
  Response: { id, cas_id, ... }

# 9. 更新用户
PUT /api/users/{id}
  Body: { ... }

# 10. 删除用户
DELETE /api/users/{id}

# 11. 查询用户
GET /api/users?keyword=&user_type=&department_id=&page=1

# 12. 用户详情
GET /api/users/{id}

# 13. 批量导入用户
POST /api/users/import
  Content-Type: multipart/form-data
  Body: { file: Excel 文件 }
  Response: { success: 100, failed: 2, errors: [...] }

# ============ 服务管理接口 ============

# 14. 注册服务
POST /api/services
  Body: { name, service_id, base_url, callback_url, ... }

# 15. 服务列表
GET /api/services

# 16. 服务详情
GET /api/services/{id}

# 17. 更新服务
PUT /api/services/{id}

# 18. 删除服务
DELETE /api/services/{id}

# ============ 角色管理接口 ============

# 19. 创建角色
POST /api/roles
  Body: { name, code, permissions }

# 20. 分配角色给用户
POST /api/users/{userId}/roles
  Body: { roleIds: [...] }

# 21. 获取用户角色
GET /api/users/{userId}/roles

# ============ 审计日志接口 ============

# 22. 登录日志
GET /api/audit-logs?event_type=&username=&start_date=&end_date=&page=1

# 23. 统计报表
GET /api/stats/overview
  Response: {
    total_users: 1000,
    active_sessions: 150,
    today_logins: 500,
    failed_logins: 12
  }

# 24. 服务调用统计
GET /api/stats/services
  Response: [
    { service: 'HIS2026', logins: 300, activeSessions: 50 },
    { service: 'OtherSystem', logins: 200, activeSessions: 30 }
  ]

# ============ 健康检查 ============

# 25. 健康检查
GET /health
  Response: { status: 'ok', timestamp: '...' }
```

---

## 六、CAS 协议标准响应格式

### 6.1 CAS 2.0 验证成功响应

```xml
<cas:serviceResponse xmlns:cas="http://www.yale.edu/tp/cas">
  <cas:authenticationSuccess>
    <cas:user>zhangsan</cas:user>
    <cas:attributes>
      <cas:realName>张三</cas:realName>
      <cas:email>zhangsan@university.edu.cn</cas:email>
      <cas:userType>faculty</cas:userType>
      <cas:department>计算机学院</cas:department>
      <cas:employeeId>10001</cas:employeeId>
      <cas:phone>13800138000</cas:phone>
      <cas:avatar>http://.../avatar.jpg</cas:avatar>
    </cas:attributes>
  </cas:authenticationSuccess>
</cas:serviceResponse>
```

### 6.2 CAS 2.0 验证失败响应

```xml
<cas:serviceResponse xmlns:cas="http://www.yale.edu/tp/cas">
  <cas:authenticationFailure code="INVALID_TICKET">
    Ticket ST-123 not recognized
  </cas:authenticationFailure>
</cas:serviceResponse>
```

### 6.3 单点登出 XML

```xml
<LogoutRequest>
  <samlp:ID>_00000000-0000-0000-0000-000000000000</samlp:ID>
  <samlp:IssueInstant>2026-03-12T08:00:00Z</samlp:IssueInstant>
  <samlp:Reason>user</samlp:Reason>
  <saml:NameID>zhangsan</saml:NameID>
  <samlp:SessionIndex>TGT-xxx</samlp:SessionIndex>
</LogoutRequest>
```

---

## 七、HIS2026 集成方案

### 7.1 后端集成（NestJS + passport-cas）

```typescript
// apps/api/src/modules/auth/cas.strategy.ts
import { Strategy as CasStrategy } from 'passport-cas'

export class CasAuthStrategy {
  constructor() {
    this.strategy = new CasStrategy(
      {
        ssoBasePath: process.env.CAS_SERVER_URL,
        serverBasePath: process.env.API_BASE_URL,
        serviceUrl: `${process.env.API_BASE_URL}/auth/cas/callback`,
        version: 'CAS2.0'
      },
      async (profile, done) => {
        // 1. 查找或创建本地用户
        let user = await this.userModel.findOne({ 
          where: { casId: profile.user }
        })
        
        if (!user) {
          user = await this.userModel.create({
            casId: profile.user,
            username: profile.attributes.username,
            realName: profile.attributes.realName,
            email: profile.attributes.email,
            department: profile.attributes.department,
            userType: this.mapUserType(profile.attributes.userType)
          })
        }
        
        return done(null, user)
      }
    )
  }
}
```

### 7.2 前端登录页

```typescript
// apps/web/src/pages/Login/Login.tsx
export function Login() {
  const handleCasLogin = () => {
    const casLoginUrl = `${CAS_SERVER}/cas/login?service=${encodeURIComponent(REDIRECT_URI)}`
    window.location.href = casLoginUrl
  }
  
  return (
    <div className="login-page">
      <h1>HIS2026 房屋管理系统</h1>
      <p>学校统一身份认证</p>
      <button onClick={handleCasLogin}>
        统一身份认证登录
      </button>
    </div>
  )
}
```

### 7.3 回调处理

```typescript
// apps/api/src/modules/auth/auth.controller.ts
@Controller('auth')
export class AuthController {
  @Get('cas/callback')
  @UseGuards(CasGuard)
  async casCallback(@Req() req, @Res() res) {
    // CAS Guard 已验证 ST，req.user 包含用户信息
    const jwt = this.jwtService.sign({ userId: req.user.id })
    
    // 重定向到前端，带上 JWT
    res.redirect(`${FRONTEND_URL}/auth/callback?jwt=${jwt}`)
  }
}
```

### 7.4 环境变量配置

```env
# apps/api/.env
CAS_SERVER_URL=http://cas-server:8080/cas
API_BASE_URL=http://api:3000

# apps/web/.env
VITE_CAS_SERVER_URL=http://cas-server:8080

# services/cas-server/.env
MYSQL_HOST=mysql-master
MYSQL_PORT=3306
MYSQL_DATABASE=cas_auth
MYSQL_USER=cas_user
MYSQL_PASSWORD=cas_password
REDIS_HOST=redis
REDIS_PORT=6379
JWT_SECRET=your-cas-jwt-secret
TGT_EXPIRES_IN=2h
ST_EXPIRES_IN=10s
```

---

## 八、Docker 部署配置

```yaml
# docker/cas-server/docker-compose.yml
version: '3.8'

services:
  cas-server:
    build:
      context: ../../services/cas-server
      dockerfile: Dockerfile
    container_name: cas-server
    ports:
      - "8080:3000"
    environment:
      - NODE_ENV=production
      - MYSQL_HOST=mysql-master
      - MYSQL_PORT=3306
      - MYSQL_DATABASE=cas_auth
      - MYSQL_USER=cas_user
      - MYSQL_PASSWORD=cas_password
      - REDIS_HOST=redis
      - REDIS_PORT=6379
      - REDIS_PASSWORD=cas_redis_password
      - JWT_SECRET=your-cas-jwt-secret
      - TGT_EXPIRES_IN=2h
      - ST_EXPIRES_IN=10s
      - LOG_LEVEL=info
    depends_on:
      - mysql-master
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
    container_name: cas-redis
    command: redis-server --requirepass cas_redis_password --appendonly yes
    volumes:
      - cas_redis_data:/data
    networks:
      - his2026-network
    restart: always

volumes:
  cas_redis_data:

networks:
  his2026-network:
    external: true
```

---

## 九、目录结构

```
his2026/
├── apps/
│   ├── api/              # NestJS 后端
│   ├── web/              # React 前端
│   └── cas-server/       # 【新增】CAS 认证中心
│       ├── src/
│       │   ├── main.ts
│       │   ├── config/
│       │   │   ├── index.ts
│       │   │   └── database.ts
│       │   ├── modules/
│       │   │   ├── auth/
│       │   │   │   ├── auth.controller.ts
│       │   │   │   ├── auth.service.ts
│       │   │   │   ├── cas-protocol.service.ts
│       │   │   │   └── cas-protocol.xml.ts  # XML 响应模板
│       │   │   ├── user/
│       │   │   │   ├── user.controller.ts
│       │   │   │   ├── user.service.ts
│       │   │   │   └── user.entity.ts
│       │   │   ├── service/
│       │   │   │   ├── service.controller.ts
│       │   │   │   ├── service.service.ts
│       │   │   │   └── service.entity.ts
│       │   │   ├── role/
│       │   │   │   ├── role.controller.ts
│       │   │   │   ├── role.service.ts
│       │   │   │   └── role.entity.ts
│       │   │   ├── audit/
│       │   │   │   ├── audit.controller.ts
│       │   │   │   ├── audit.service.ts
│       │   │   │   └── audit.entity.ts
│       │   │   └── ldap/
│       │   │       ├── ldap.service.ts
│       │   │       └── ldap.sync.ts
│       │   ├── common/
│       │   │   ├── decorators/
│       │   │   ├── filters/
│       │   │   ├── guards/
│       │   │   └── interceptors/
│       │   └── utils/
│       ├── test/
│       ├── Dockerfile
│       └── package.json
├── services/
│   ├── dxf-parser/
│   ├── map-api/
│   └── ldap-sync/        # 【可选】LDAP 同步服务
├── docker/
│   └── docker-compose.yml
└── docs/
    └── plans/
        └── cas-design.md  # 【本文档】
```

---

## 十、用户导入模板

### Excel 导入模板格式

| 学号/工号 | 姓名 | 邮箱 | 手机号 | 用户类型 | 部门 | 性别 |
|-----------|------|------|--------|----------|------|------|
| 10001 | 张三 | zhangsan@edu.cn | 13800138000 | faculty | 计算机学院 | male |
| 20001 | 李四 | lisi@edu.cn | 13900139000 | student | 软件学院 | female |

### 导入响应

```json
{
  "success": true,
  "data": {
    "total": 100,
    "imported": 98,
    "failed": 2,
    "errors": [
      {
        "row": 5,
        "username": "wangwu",
        "error": "邮箱格式错误"
      },
      {
        "row": 12,
        "username": "zhaoliu",
        "error": "学号已存在"
      }
    ]
  }
}
```

---

## 十一、密码策略

```typescript
const passwordPolicy = {
  minLength: 8,
  requireUppercase: true,
  requireLowercase: true,
  requireNumbers: true,
  requireSpecialChars: true,
  specialChars: '!@#$%^&*()_+-=[]{}|;:,.<>?',
  maxLength: 32,
  historyCount: 5,  // 不能使用最近 5 次用过的密码
  expirationDays: 90  // 密码 90 天过期
}
```

### 密码错误响应

```json
{
  "success": false,
  "error": {
    "code": "PASSWORD_POLICY_VIOLATION",
    "message": "密码不符合要求",
    "requirements": [
      "最少 8 个字符",
      "包含大写字母",
      "包含小写字母",
      "包含数字",
      "包含特殊字符"
    ]
  }
}
```

---

## 十二、安全考虑

### 12.1 密码安全

- 使用 bcrypt 加密存储密码
- 密码传输使用 HTTPS（生产环境）
- 登录失败 5 次后锁定账号 30 分钟

### 12.2 Ticket 安全

- ST 一次性使用，使用后立即失效
- TGT 绑定 IP 地址（可选）
- 所有 Ticket 通过 Redis 存储，设置合理 TTL

### 12.3 会话安全

- 单账号多设备登录限制（可配置）
- 会话超时自动登出
- 支持主动登出所有设备

### 12.4 审计日志

- 所有登录/登出操作记录日志
- 敏感操作记录操作前后数据
- 日志保留 180 天

---

## 十三、LDAP 同步（可选）

### 13.1 LDAP 配置

```env
LDAP_HOST=ldap.university.edu.cn
LDAP_PORT=389
LDAP_BASE_DN=dc=university,dc=edu,dc=cn
LDAP_BIND_DN=cn=admin,dc=university,dc=edu,dc=cn
LDAP_BIND_PASSWORD=ldap_password
LDAP_USER_FILTER=(objectClass=person)
LDAP_SYNC_INTERVAL=3600  # 每小时同步一次
```

### 13.2 同步策略

| 策略 | 描述 |
|------|------|
| 增量同步 | 仅同步变化的用户 |
| 全量同步 | 定期全量比对 |
| 自动创建 | LDAP 新用户自动创建到本地 |
| 自动禁用 | LDAP 禁用用户本地同步禁用 |

---

## 十四、实施计划

### 阶段一：核心功能（2 周）

| 周次 | 任务 | 交付物 |
|------|------|--------|
| 周 1 | CAS Server 项目初始化 | 可运行的基础框架 |
| 周 1 | 用户管理 CRUD + 登录认证 | 用户管理 API |
| 周 2 | CAS 协议实现（ST/TGT） | CAS 2.0 标准协议 |
| 周 2 | 服务注册管理 | 服务管理功能 |

### 阶段二：增强功能（1 周）

| 周次 | 任务 | 交付物 |
|------|------|--------|
| 周 3 | 角色权限管理 | RBAC 功能 |
| 周 3 | 审计日志 + 统计报表 | 日志查询页面 |
| 周 3 | Excel 用户导入 | 批量导入功能 |

### 阶段三：HIS2026 集成（1 周）

| 周次 | 任务 | 交付物 |
|------|------|--------|
| 周 4 | HIS2026 后端 CAS 集成 | passport-cas 策略 |
| 周 4 | HIS2026 前端登录页 | CAS 登录按钮 |
| 周 4 | 联调测试 | 完整登录流程 |

### 阶段四：LDAP 同步（可选，1 周）

| 周次 | 任务 | 交付物 |
|------|------|--------|
| 周 5 | LDAP 连接器开发 | LDAP 同步服务 |
| 周 5 | 同步策略实现 | 自动同步功能 |

---

## 十五、管理后台 UI 设计

### 15.1 用户管理页面

```
┌─────────────────────────────────────────────────────────────┐
│  CAS 认证中心 - 用户管理                                     │
├─────────────────────────────────────────────────────────────┤
│  [搜索框] [用户类型▼] [部门▼]  [搜索]  [导入]  [新增用户]    │
├─────────────────────────────────────────────────────────────┤
│  ☑ │ 学号/工号 │ 姓名 │ 类型 │ 部门 │ 邮箱 │ 状态 │ 操作   │
│  ──┼────────────┼──────┼──────┼──────┼──────┼──────┼──────│
│  ☐ │ 10001     │ 张三 │ 教职工│计算机│...  │ 正常 │ 编辑  │
│    │            │      │      │      │      │      │ 删除  │
├─────────────────────────────────────────────────────────────┤
│  共 1000 条记录  [首页] [上一页] 1/50 [下一页] [末页]        │
└─────────────────────────────────────────────────────────────┘
```

### 15.2 服务管理页面

```
┌─────────────────────────────────────────────────────────────┐
│  CAS 认证中心 - 服务管理                                     │
├─────────────────────────────────────────────────────────────┤
│  [新增服务]                                                 │
├─────────────────────────────────────────────────────────────┤
│  服务名称   │ 服务 ID    │ 回调 URL           │ 状态 │ 操作  │
│  ──────────┼────────────┼────────────────────┼──────┼──────│
│  HIS2026   │ his2026    │ http://.../callback│ 启用 │ 编辑  │
│           │            │                    │      │ 删除  │
└─────────────────────────────────────────────────────────────┘
```

### 15.3 审计日志页面

```
┌─────────────────────────────────────────────────────────────┐
│  CAS 认证中心 - 审计日志                                     │
├─────────────────────────────────────────────────────────────┤
│  时间范围：[2026-03-01] 至 [2026-03-12]  事件类型▼  [搜索]  │
├─────────────────────────────────────────────────────────────┤
│  时间               │ 用户   │ 事件类型    │ IP       │ 结果 │
│  ──────────────────┼────────┼─────────────┼──────────┼──────│
│  2026-03-12 10:30  │ zhangsan│ login_success│ 192.168.1│ ✅   │
│  2026-03-12 10:28  │ lisi   │ login_failure│ 192.168.2│ ❌   │
└─────────────────────────────────────────────────────────────┘
```

---

## 十六、监控与告警

### 16.1 监控指标

- 认证请求量 (QPS)
- 认证成功率
- 平均响应时间
- 活跃会话数
- Redis 连接数

### 16.2 告警规则

| 指标 | 阈值 | 告警方式 |
|------|------|----------|
| 认证失败率 | > 10% | 邮件 + 短信 |
| 响应时间 P95 | > 1s | 邮件 |
| Redis 连接失败 | 连续 3 次 | 邮件 + 短信 |
| 服务不可用 | 健康检查失败 | 邮件 + 短信 |

---

## 十七、与独立地图 API 的协作

```
┌─────────────────────────────────────────────────────────────────┐
│                        内网部署总览                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │  CAS Server  │  │  HIS2026     │  │  独立地图 API │          │
│  │   端口 8080   │  │   端口 3000  │  │   端口 4000   │          │
│  │              │  │   3001(web)  │  │              │          │
│  │  - TGT/ST    │  │  - 房产管理  │  │  - 瓦片服务   │          │
│  │  - 用户管理   │  │  - 报修合同  │  │  - 地理编码   │          │
│  │  - 审计日志   │  │  - VR 看房   │  │  - 路径规划   │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│         │                   │                    │               │
│         └───────────────────┼────────────────────┘               │
│                             ▼                                    │
│                  ┌──────────────────┐                           │
│                  │  Nginx 统一入口   │                           │
│                  │  端口 80/443     │                           │
│                  └──────────────────┘                           │
│                             │                                    │
│                             ▼                                    │
│                        学校内网用户                              │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 十八、待确认问题

| 序号 | 问题 | 建议/选项 |
|------|------|-----------|
| 1 | **CAS Server 部署位置** | A. 独立服务器 B. 与 HIS2026 同机器（不同容器）✅ |
| 2 | **用户数据来源** | A. 本地创建 B. LDAP 同步 C. Excel 导入✅ |
| 3 | **是否需要对接学校 LDAP** | A. 需要 B. 不需要✅ C. 后续对接 |
| 4 | **初始用户如何导入** | A. Excel 批量导入✅ B. 手动创建 |
| 5 | **密码策略要求** | 最少 8 位 + 大小写 + 数字 + 特殊字符✅ |
| 6 | **是否需要多因素认证** | A. 仅密码✅ B. 密码 + 短信 C. 密码 + 邮箱 |
| 7 | **CAS Server 端口** | 建议 8080✅ |
| 8 | **是否需要管理后台 UI** | A. 需要✅ B. 仅 API 即可 |

---

## 十九、后续扩展

### 19.1 可选功能

- [ ] OAuth2 协议支持（对接第三方系统）
- [ ] 多因素认证（短信/邮箱/TOTP）
- [ ] 微信扫码登录
- [ ] 人脸识别登录
- [ ] 账号申诉与找回

### 19.2 扩展建议

1. 当用户量增长时，可增加 Redis 集群
2. 当需要高可用时，可部署多 CAS Server 实例
3. 可考虑使用 Apereo CAS 替换（功能更全）

---

*文档版本：1.0*  
*最后更新：2026-03-12*
