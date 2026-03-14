# SSO 集成测试指南

## 配置说明

### 1. SSO Server 配置（已完成）

- **SSO Server URL**: `https://chungjee.familyds.org:9843`
- **App ID**: `f48255f3491efa04bb2fca9ae8d5a246`
- **Redirect URI**: `https://chungjee.cc.cd:1159/auth/sso/callback` ✓ 已注册

### 2. 前端配置

文件：`apps/web/.env`

```env
VITE_API_BASE_URL=http://localhost:30000/api/v1
VITE_SSO_SERVER_URL=https://chungjee.familyds.org:9843
VITE_SSO_APP_ID=f48255f3491efa04bb2fca9ae8d5a246
VITE_SSO_REDIRECT_URI=https://chungjee.cc.cd:1159/auth/sso/callback
```

### 3. 后端配置

文件：`docker/.env`

```env
SSO_SERVER_URL=https://chungjee.familyds.org:9843
SSO_APP_ID=f48255f3491efa04bb2fca9ae8d5a246
```

## SSO 登录流程

```
┌──────────┐    ┌──────────┐    ┌───────────┐    ┌──────────
│  用户    │    │  前端    │    │ SSO Server│    │  后端    │
└────┬─────┘    └────┬─────┘    └─────┬─────┘    └────┬─────
     │               │                │                │
     │ 1. 点击 SSO 登录  │                │                │
     │──────────────>│                │                │
     │               │                │                │
     │               │ 2. 加载 SDK     │                │
     │               │───────────────>│                │
     │               │                │                │
     │               │ 3. 初始化 SDK   │                │
     │               │   (redirect_uri)                │
     │               │───────────────>│                │
     │               │                │                │
     │               │ 4. 弹出登录窗口                 │
     │               │<───────────────│                │
     │               │                │                │
     │ 5. 输入账号密码登录            │                │
     │───────────────────────────────>│                │
     │               │                │                │
     │ 6. 登录成功，重定向到 redirect_uri #access_token=xxx
     │<────────────────────────────────────────────────│
     │               │                │                │
     │ 7. 访问 /auth/sso/callback     │                │
     │──────────────>│                │                │
     │               │                │                │
     │               │ 8. 提取 access_token            │
     │               │                │                │
     │               │ 9. 请求 /api/v1/auth/sso/exchange
     │               │───────────────────────────────>│
     │               │                │                │
     │               │                │ 10. 验证 token │
     │               │                │───────────────>│
     │               │                │                │
     │               │                │ 11. 返回用户信息
     │               │                │<───────────────│
     │               │                │                │
     │               │ 12. 生成 JWT，返回用户信息+token│
     │               │<───────────────────────────────│
     │               │                │                │
     │ 13. 登录成功，跳转到首页       │                │
     │<──────────────│                │                │
     └               └                └                └
```

## 测试步骤

### 步骤 1: 启动服务

```bash
# 启动后端和前端
cd /Users/zhanglj/opencode/workspace/His2026
pnpm dev
```

### 步骤 2: 创建 SSO 用户映射

**方法 A: 通过 API 创建**

```bash
# 1. 先获取 JWT token（通过本地登录）
curl -X POST http://localhost:30000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"your_password"}'

# 2. 使用 token 创建 SSO 映射
curl -X POST http://localhost:30000/api/v1/auth/sso/mapping \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "ssoUserId": 1001,
    "ssoUserName": "admin_sso",
    "hisUserId": 1,
    "hisUsername": "admin",
    "realName": "系统管理员",
    "roleId": 1
  }'
```

**方法 B: 直接插入数据库**

```bash
# 启动 Docker
pnpm docker:up

# 执行 SQL 脚本
docker exec his2026-mysql-master mysql -uroot -phis2026_root his2026 \
  -e "INSERT INTO sso_user_mapping (sso_user_id, sso_user_name, his_user_id, his_username, real_name, role_id, user_type, is_active) VALUES (1001, 'admin_sso', 1, 'admin', '系统管理员', 1, 'admin', TRUE) ON DUPLICATE KEY UPDATE his_user_id=1;"
```

### 步骤 3: 测试 SSO 登录

1. 打开浏览器访问：`https://chungjee.cc.cd:1159/login`
2. 点击 "统一身份认证登录" 按钮
3. 在弹出的 SSO 登录窗口输入账号密码
4. 登录成功后会自动重定向到回调页面
5. 验证是否成功登录并跳转到首页

### 步骤 4: 验证 API 端点

```bash
# 获取 SSO 配置
curl http://localhost:30000/api/v1/auth/sso/config

# 期望响应:
# {"success":true,"data":{"ssoEnabled":true,"ssoServerUrl":"...","appId":"***a246"}}

# 测试 Token 交换（需要有效的 access_token）
curl "http://localhost:30000/api/v1/auth/sso/exchange?access_token=YOUR_ACCESS_TOKEN"
```

## 常见问题排查

### 1. "用户未在系统中注册"

**原因**: SSO 用户 ID 未在 `sso_user_mapping` 表中创建映射

**解决**: 创建 SSO 用户映射（见步骤 2）

### 2. "SSO SDK 加载失败"

**原因**: 无法访问 SSO Server 的 SDK 脚本

**检查**:
```bash
curl -I https://chungjee.familyds.org:9843/webman/sso/synoSSO-1.0.0.js
```

### 3. 重定向后没有反应

**原因**: 回调路由未正确处理 hash 参数

**检查**: 浏览器控制台是否有错误信息

### 4. "Token 已过期或无效"

**原因**: access_token 已过期或被撤销

**解决**: 重新进行 SSO 登录

## API 端点列表

| 端点 | 方法 | 说明 | 认证 |
|------|------|------|------|
| `/auth/sso/config` | GET | 获取 SSO 配置（公开） | ❌ |
| `/auth/sso/exchange` | GET | 交换 access_token 获取用户信息 | ❌ |
| `/auth/sso/mapping` | POST | 创建 SSO 用户映射 | ✅ |
| `/auth/sso/mappings` | GET | 获取所有 SSO 用户映射 | ✅ |
| `/auth/sso/mappings/:id/deactivate` | POST | 禁用 SSO 用户映射 | ✅ |

## 相关文件

- 前端 SSO 服务：`apps/web/src/services/sso.ts`
- 前端回调页面：`apps/web/src/pages/auth/SsoCallback.tsx`
- 前端登录页面：`apps/web/src/pages/auth/Login.tsx`
- 后端 SSO 服务：`apps/api/src/modules/auth/sso.service.ts`
- 后端 SSO 控制器：`apps/api/src/modules/auth/sso.controller.ts`
- 数据库实体：`apps/api/src/modules/auth/entities/sso-user-mapping.entity.ts`

## 更新日期

2026-03-13
