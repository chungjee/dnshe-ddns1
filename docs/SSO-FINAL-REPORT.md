# SSO 集成最终报告

**日期**: 2026-03-13  
**调试工具**: chrome-devtools MCP

---

## 当前状态

### ✅ 正常工作的组件
| 组件 | 状态 | 说明 |
|------|------|------|
| SSO Server | ✅ 200 OK | https://chungjee.familyds.org:9843 |
| SSO SDK | ✅ 可加载 | synoSSO-1.0.0.js |
| Token 交换 API | ✅ 200 OK | /webman/sso/SSOAccessToken.cgi |
| 前端服务 | ✅ 200 OK | https://localhost:1159 |
| 后端服务 | ✅ 200 OK | http://localhost:30000 |

### ❌ 问题组件
| 组件 | 状态 | 问题 |
|------|------|------|
| OAuth2 端点 | ❌ 404 | `/oauth2/authorization` 不存在 |
| SDK Callback | ❌ iframe 不支持 | 返回 `iframe_query_status_not_support_any_more` |

---

## 根本原因

**Synology SSO Server 未启用 OAuth2 功能**

当前 App ID `f48255f3491efa04bb2fca9ae8d5a246` 是传统的 SSO 应用配置，不支持：
1. OAuth2 Authorization Code Flow
2. OAuth2 Implicit Grant Flow
3. JavaScript SDK 回调方式

---

## 解决方案

### 方案 A: 在 DSM 中启用 OAuth2 应用（推荐）

**需要 DSM 管理员权限**

1. 登录 DSM: `https://chungjee.familyds.org:9843`
2. 打开 **SSO Server** 应用
3. 进入 **应用列表**
4. 点击 **新增** 或编辑现有应用
5. 配置 OAuth2:
   - 应用名称：`HIS2026`
   - **启用 OAuth 2.0**
   - 客户端 ID: `f48255f3491efa04bb2fca9ae8d5a246`（或生成新的）
   - 重定向 URI: `https://chungjee.cc.cd:1159/auth/sso/callback`
   - 授权类型：勾选 **Implicit Grant** 或 **Authorization Code**
6. 保存并启用

### 方案 B: 修改前端使用 DSM Cookie 方式

如果不方便修改 SSO Server 配置，可以改用 DSM Cookie 认证：

```typescript
// apps/web/src/services/sso.ts
export function login(): void {
  // 直接重定向到 SSO Server 登录页
  const params = new URLSearchParams({
    app_id: APP_ID,
    redirect_uri: REDIRECT_URI
  })
  window.location.href = `${SSO_SERVER}/webman/sso/SSOLogin.cgi?${params}`
}
```

但这种方式需要 SSO Server 配置正确的 redirect_uri 白名单。

### 方案 C: 后端代理认证

后端调用 SSO Server API 获取 token：

```typescript
// apps/api/src/modules/auth/sso.service.ts
async loginWithSso(username: string, password: string) {
  // 1. 调用 DSM 认证 API
  // 2. 获取 SSO session
  // 3. 交换 access_token
  // 4. 返回给前端
}
```

---

## 代码已就绪

以下代码已修改并准备就绪：

### 前端
- ✅ `apps/web/src/services/sso.ts` - SSO 服务（已添加 synossoJSSDK 参数）
- ✅ `apps/web/src/pages/auth/Login.tsx` - 登录页面
- ✅ `apps/web/src/pages/auth/SsoCallback.tsx` - 回调处理
- ✅ `apps/web/src/App.tsx` - 路由配置

### 后端
- ✅ `apps/api/src/modules/auth/sso.service.ts` - SSO 服务
- ✅ `apps/api/src/modules/auth/sso.controller.ts` - SSO 控制器
- ✅ `apps/api/src/modules/auth/entities/sso-user-mapping.entity.ts` - 用户映射实体

### 数据库
- ✅ `sso_user_mapping` 表已创建

---

## 下一步行动

**联系 DSM 管理员执行以下操作**:

1. 登录 DSM SSO Server 管理后台
2. 启用 OAuth2 应用
3. 配置正确的 redirect_uri
4. 测试 OAuth2 端点：
   ```bash
   curl -sk "https://chungjee.familyds.org:9843/oauth2/authorization?response_type=token&client_id=YOUR_APP_ID&redirect_uri=YOUR_REDIRECT_URI"
   ```
   应该返回 200 或 302，而不是 404

---

## 调试记录

使用 chrome-devtools MCP 执行的调试步骤：
1. ✅ 导航到登录页面
2. ✅ 加载 SSO SDK
3. ✅ 点击 SSO 登录按钮
4. ✅ 打开 SSO 登录弹窗
5. ✅ 输入用户名和密码
6. ✅ 点击登录
7. ❌ 收到 callback 但 status 为 `iframe_query_status_not_support_any_more`
8. ❌ OAuth2 端点返回 404

---

**报告生成时间**: 2026-03-13  
**调试人员**: AI Assistant (使用 chrome-devtools MCP)
