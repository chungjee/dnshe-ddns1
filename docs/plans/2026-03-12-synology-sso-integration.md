# Synology SSO Server 集成方案

**创建日期**: 2026-03-12  
**版本**: 1.0  
**协议基础**: OAuth 2.0

---

## 一、方案概述

### 1.1 背景

学校已部署 **Synology SSO Server**，HIS2026 系统需要集成该 SSO 实现统一认证，避免重复建设 CAS 系统。

### 1.2 技术选型对比

| 方案 | 状态 | 建议 |
|------|------|------|
| Synology SSO Server | ✅ 学校已有 | **推荐采用** |
| 自研 CAS Server | ❌ 需要新建 | 不推荐（重复建设） |
| Apereo CAS | ❌ 需要新建 | 不推荐（重复建设） |

---

## 二、Synology SSO 架构

### 2.1 认证流程

```
┌──────────────────┐      ┌──────────────────┐      ┌──────────────────┐
│   HIS2026 前端   │ ───→ │   HIS2026 后端   │ ───→ │  Synology SSO    │
│  (React SPA)     │ ←─── │  (NestJS API)    │ ←─── │    Server        │
└──────────────────┘      └──────────────────┘      └──────────────────┘
                                │
                                ▼
                       ┌──────────────────┐
                       │   HIS2026 数据库  │
                       │   (用户映射表)    │
                       └──────────────────┘
```

### 2.2 详细认证步骤

| 步骤 | 操作 | 说明 |
|------|------|------|
| 1 | 前端加载 SSO SDK | `synoSSO-1.0.0.js` |
| 2 | 初始化 SDK | `SYNOSSO.init()` |
| 3 | 用户点击登录 | `SYNOSSO.login()` |
| 4 | SSO 弹出登录窗口 | 用户输入账号密码 |
| 5 | 获取 access_token | 回调函数接收 token |
| 6 | Token 交换 | 后端调用 `/SSOAccessToken.cgi` |
| 7 | 创建本地 Session | 生成 HIS2026 JWT |

---

## 三、API 接口详解

### 3.1 JavaScript SDK API

#### 初始化 SDK

```javascript
SYNOSSO.init({
    oauthserver_url: 'https://sso.his2026.local:5000',
    app_id: 'HIS2026_APP_ID',
    redirect_uri: 'https://his2026.local/auth/callback',
    callback: authCallback,
    // 可选 - 目录服务配置
    domain_name: 'HIS2026.COM',
    ldap_baseDN: 'dc=his2026,dc=com'
});
```

#### 用户登录

```javascript
SYNOSSO.login();
```

**回调响应**:
```javascript
// 成功
{ status: 'login', access_token: 'ABCDE12345' }

// 失败
{ status: 'not_login' }
// 或
{ status: 'ERR_STRING' }
```

#### 用户登出

```javascript
SYNOSSO.logout(function() {
    console.log('User logged out from SSO Server');
});
```

### 3.2 HTTP REST API

#### Token 交换接口

**端点**: `GET /webman/sso/SSOAccessToken.cgi`

**请求参数**:
| 参数 | 必填 | 说明 |
|------|------|------|
| `action` | ✅ | 固定为 `exchange` |
| `access_token` | ✅ | 从登录响应获取的访问令牌 |
| `app_id` | ✅ | 应用 ID |

**请求示例**:
```bash
curl "http://DSM_IP:5000/webman/sso/SSOAccessToken.cgi?action=exchange&access_token=TOKEN&app_id=APP_ID"
```

**成功响应**:
```json
{
    "success": true,
    "data": {
        "user_id": 1024,
        "user_name": "john"
    }
}
```

**错误响应**:
```json
{
    "success": false,
    "error": "ERR_STRING"
}
```

---

## 四、错误代码对照表

| 错误代码 | 说明 | 可能原因 |
|----------|------|----------|
| `server_error` | SSO 服务器错误 | 服务器内部问题 |
| `parameter_error` | 初始化参数错误 | `SYNOSSO.init` 参数格式不正确 |
| `invalid_app_id` | APP_ID 错误 | 应用 ID 未注册或已失效 |
| `invalid_redirect_uri` | 重定向 URI 错误 | URI 与注册的不匹配 |
| `invalid_directory_service` | 目录服务不一致 | 配置的目录服务与 DSM 不匹配 |
| `invalid_token` | 无效的访问令牌 | Token 过期或被撤销 |
| `unknown_error` | 其他意外错误 | 未分类的错误 |

---

## 五、与 CAS 协议对比

| 特性 | Synology SSO | 标准 CAS |
|------|--------------|----------|
| 协议基础 | OAuth 2.0 | CAS Protocol |
| 认证方式 | Access Token | Service Ticket (ST) |
| 响应格式 | JSON | XML |
| 用户属性 | user_id, user_name | 可扩展 Attribute |
| SDK 支持 | 官方 JS SDK | 多语言客户端 |
| 集成难度 | 简单 | 中等 |

---

## 六、HIS2026 集成实现

### 6.1 后端实现 (NestJS)

```typescript
// apps/api/src/modules/auth/sso.service.ts
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

@Injectable()
export class SsoService {
  constructor(private configService: ConfigService) {}

  private readonly ssoConfig = {
    server: this.configService.get('SSO_SERVER_URL'),
    appId: this.configService.get('SSO_APP_ID'),
  };

  /**
   * 使用 access_token 交换用户信息
   */
  async exchangeToken(accessToken: string) {
    try {
      const response = await axios.get(
        `${this.ssoConfig.server}/webman/sso/SSOAccessToken.cgi`,
        {
          params: {
            action: 'exchange',
            access_token: accessToken,
            app_id: this.ssoConfig.appId,
          },
        }
      );

      if (response.data.success) {
        const { user_id, user_name } = response.data.data;
        
        // 查询本地用户映射
        const localUser = await this.findLocalUserBySSO(user_id);
        
        if (!localUser) {
          throw new UnauthorizedException('用户未在 HIS2026 系统中注册');
        }
        
        return localUser;
      } else {
        throw new UnauthorizedException(`SSO 验证失败：${response.data.error}`);
      }
    } catch (error) {
      throw new UnauthorizedException(`SSO 验证失败：${error.message}`);
    }
  }

  /**
   * 根据 SSO user_id 查找本地用户
   */
  private async findLocalUserBySSO(ssoUserId: number) {
    // TODO: 查询 sso_user_mapping 表
    return {
      id: 1,
      username: 'test',
      realName: '测试用户',
      role: 'faculty'
    };
  }
}
```

### 6.2 控制器实现

```typescript
// apps/api/src/modules/auth/sso.controller.ts
import { Controller, Get, Query, Res, Post } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { SsoService } from './sso.service';
import { JwtService } from '@nestjs/jwt';

@ApiTags('SSO 认证')
@Controller('auth/sso')
export class SsoController {
  constructor(
    private ssoService: SsoService,
    private jwtService: JwtService,
  ) {}

  @Get('exchange')
  @ApiOperation({ summary: 'Token 交换 - 获取用户信息并生成 JWT' })
  async exchangeToken(@Query('access_token') accessToken: string) {
    const user = await this.ssoService.exchangeToken(accessToken);
    
    const jwt = this.jwtService.sign({
      userId: user.id,
      username: user.username,
      ssoUserId: user.ssoUserId,
    });

    return {
      success: true,
      data: {
        user: {
          id: user.id,
          username: user.username,
          realName: user.realName,
          role: user.role,
        },
        token: jwt,
      }
    };
  }

  @Post('logout')
  @ApiOperation({ summary: 'SSO 登出' })
  async logout() {
    // 清除本地 session
    return { success: true, message: '已登出' };
  }
}
```

### 6.3 前端实现 (React)

```typescript
// apps/web/src/services/sso.ts
export interface SSOConfig {
    oauthserver_url: string;
    app_id: string;
    redirect_uri: string;
}

const SSO_CONFIG: SSOConfig = {
    oauthserver_url: import.meta.env.VITE_SSO_SERVER_URL || 'https://sso.his2026.local:5000',
    app_id: import.meta.env.VITE_SSO_APP_ID || 'HIS2026_APP',
    redirect_uri: `${window.location.origin}/auth/sso/callback`,
};

export function initSSO(): Promise<void> {
    return new Promise((resolve, reject) => {
        // 检查 SDK 是否已加载
        if (window.SYNOSSO) {
            resolve();
            return;
        }

        // 动态加载 SSO SDK
        const script = document.createElement('script');
        script.src = `${SSO_CONFIG.oauthserver_url}/webman/sso/synoSSO-1.0.0.js`;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error('SSO SDK 加载失败'));
        document.head.appendChild(script);
    });
}

export function login(callback: (response: any) => void) {
    if (window.SYNOSSO) {
        window.SYNOSSO.init({
            ...SSO_CONFIG,
            callback: callback,
        });
        window.SYNOSSO.login();
    } else {
        initSSO().then(() => {
            window.SYNOSSO.init({
                ...SSO_CONFIG,
                callback: callback,
            });
            window.SYNOSSO.login();
        });
    }
}

export function logout(callback?: () => void) {
    if (window.SYNOSSO) {
        window.SYNOSSO.logout(callback);
    } else if (callback) {
        callback();
    }
}
```

### 6.4 登录页面组件

```typescript
// apps/web/src/pages/auth/Login.tsx
import { useState, useEffect } from 'react';
import { login } from '../../services/sso';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function Login() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        // 检查 URL 中是否有 access_token
        const hash = window.location.hash;
        if (hash.includes('access_token=')) {
            handleSSOCallback(hash);
        }
    }, []);

    const handleSSOCallback = async (hash: string) => {
        setLoading(true);
        setError('');

        try {
            // 从 hash 中提取 access_token
            const params = new URLSearchParams(hash.substring(1));
            const accessToken = params.get('access_token');

            if (!accessToken) {
                throw new Error('未获取到 access_token');
            }

            // 调用后端交换用户信息
            const response = await axios.get(
                `/api/auth/sso/exchange?access_token=${accessToken}`
            );

            if (response.data.success) {
                // 保存 JWT
                localStorage.setItem('token', response.data.data.token);
                localStorage.setItem('user', JSON.stringify(response.data.data.user));
                
                // 跳转到首页
                navigate('/');
            }
        } catch (err: any) {
            setError(err.message || '登录失败，请重试');
        } finally {
            setLoading(false);
            // 清除 hash
            window.history.replaceState({}, '', window.location.pathname);
        }
    };

    const handleLogin = () => {
        setLoading(true);
        setError('');
        
        login((response: any) => {
            setLoading(false);
            
            if (response.status === 'login') {
                // SSO 登录成功，access_token 在 response 中
                handleSSOCallback(`#access_token=${response.access_token}`);
            } else if (response.status === 'not_login') {
                setError('用户未登录');
            } else {
                setError(`登录失败：${response.status}`);
            }
        });
    };

    return (
        <div className="login-page">
            <h1>HIS2026 房屋管理系统</h1>
            
            {error && (
                <div className="error-message">{error}</div>
            )}

            <button 
                onClick={handleLogin} 
                disabled={loading}
                className="sso-login-btn"
            >
                {loading ? '登录中...' : '统一身份认证登录'}
            </button>

            <p className="help-text">
                使用学校统一账号登录
            </p>
        </div>
    );
}
```

---

## 七、数据库设计

### 7.1 SSO 用户映射表

```sql
-- SSO 用户与 HIS2026 用户映射表
CREATE TABLE sso_user_mapping (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    sso_user_id INT NOT NULL UNIQUE COMMENT 'SSO 用户 ID',
    sso_user_name VARCHAR(255) NOT NULL COMMENT 'SSO 用户名',
    his_user_id INT NOT NULL COMMENT 'HIS2026 用户 ID',
    his_username VARCHAR(100) NOT NULL COMMENT 'HIS2026 用户名',
    real_name VARCHAR(100) COMMENT '真实姓名',
    email VARCHAR(100) COMMENT '邮箱',
    department_id INT COMMENT '部门 ID',
    role_id INT COMMENT '角色 ID',
    user_type ENUM('faculty', 'student', 'staff', 'admin') COMMENT '用户类型',
    is_active BOOLEAN DEFAULT TRUE COMMENT '是否启用',
    last_sync_at TIMESTAMP NULL COMMENT '最后同步时间',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_sso_user_id (sso_user_id),
    INDEX idx_his_user_id (his_user_id),
    INDEX idx_his_username (his_username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='SSO 用户映射表';
```

### 7.2 初始化数据

```sql
-- 初始化管理员映射
INSERT INTO sso_user_mapping 
    (sso_user_id, sso_user_name, his_user_id, his_username, real_name, role_id, user_type) 
VALUES 
    (1001, 'admin', 1, 'admin', '系统管理员', 1, 'admin');
```

---

## 八、环境变量配置

```env
# .env

# Synology SSO Server 配置
SSO_SERVER_URL=https://sso.his2026.local:5000
SSO_APP_ID=HIS2026_APP_ID

# 前端配置
VITE_SSO_SERVER_URL=https://sso.his2026.local:5000
VITE_SSO_APP_ID=HIS2026_APP_ID
```

---

## 九、实施步骤

### 9.1 SSO Server 配置 (DSM 管理端)

1. **安装 SSO Server 套件**
   - 登录 DSM 管理后台
   - 套件中心 → 搜索 "SSO Server" → 安装

2. **注册 HIS2026 应用**
   - SSO Server → 应用管理 → 新增
   - 填写应用名称：HIS2026
   - 获取 `app_id`
   - 配置 `redirect_uri` 白名单

3. **配置目录服务**
   - SSO Server → 目录服务
   - 选择 LDAP 或 Windows AD
   - 测试连接

### 9.2 HIS2026 后端开发

- [ ] 创建 `sso_user_mapping` 表
- [ ] 实现 `SsoService` (Token 交换)
- [ ] 实现 `SsoController` (API 端点)
- [ ] 注册模块到 `app.module.ts`
- [ ] 添加环境变量

### 9.3 HIS2026 前端开发

- [ ] 创建 `sso.ts` 服务
- [ ] 修改 `Login.tsx` 页面
- [ ] 处理 SSO 回调
- [ ] 实现登出功能
- [ ] 添加路由 `/auth/sso/callback`

### 9.4 测试与部署

- [ ] 开发环境测试
- [ ] 生产环境 SSL 配置
- [ ] 用户映射数据导入
- [ ] 监控告警配置

---

## 十、安全配置建议

| 配置项 | 建议值 | 说明 |
|--------|--------|------|
| **HTTPS** | 强制启用 | 所有 SSO 通信必须加密 |
| **SSL 验证** | 生产环境启用 | `rejectUnauthorized: true` |
| **Token 有效期** | 默认 (SSO 控制) | 建议使用短期 Token |
| **State 参数** | 必须使用 | CSRF 保护 |
| **Redirect URI** | 严格匹配 | 白名单验证 |
| **用户映射** | 本地缓存 | 减少 SSO 请求频率 |

---

## 十一、快速参考

```javascript
// === 前端初始化 ===
SYNOSSO.init({ oauthserver_url, app_id, redirect_uri, callback });

// === 登录 ===
SYNOSSO.login();

// === 登出 ===
SYNOSSO.logout(callback);

// === 后端 Token 交换 ===
GET /webman/sso/SSOAccessToken.cgi?action=exchange&access_token=TOKEN&app_id=APP_ID

// === 响应格式 ===
{ "success": true, "data": { "user_id": NUMBER, "user_name": "STRING" } }
```

---

## 十二、后续工作

### 12.1 用户同步方案

| 方案 | 说明 | 推荐度 |
|------|------|--------|
| 手动导入 | Excel 批量导入用户映射 | ⭐⭐⭐ |
| 定时同步 | 调用 SSO API 定期同步用户 | ⭐⭐⭐⭐ |
| LDAP 直连 | 直接对接学校 LDAP/AD | ⭐⭐⭐⭐⭐ |

### 12.2 扩展功能

- [ ] 多因子认证集成
- [ ] 用户属性扩展（部门、角色）
- [ ] 单点登出 (SLO) 完整实现
- [ ] Token 自动刷新机制

---

*文档版本：1.0*  
*最后更新：2026-03-12*
