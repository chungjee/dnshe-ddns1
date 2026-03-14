# SSO 集成调试报告

**调试日期**: 2026-03-13  
**调试工具**: chrome-devtools MCP  
**SSO Server**: https://chungjee.familyds.org:9843

---

## 执行步骤

1. ✅ 导航到登录页面 `https://localhost:1159/login`
2. ✅ SSO SDK 加载成功
3. ✅ 点击 SSO 登录按钮
4. ✅ SSO 弹窗打开
5. ✅ 输入用户名 `opencode`
6. ✅ 输入密码 `123456789aB`
7. ✅ 点击登录按钮
8. ❌ 未收到 access_token

---

## 发现的问题

### 核心问题
Callback 响应 status: `iframe_query_status_not_support_any_more`

### 原因
Synology SSO Server 的 JavaScript SDK 尝试使用 iframe 方式查询登录状态，但
SSO Server 已禁用此功能。

### 网络请求分析
| 端点 | 状态 | 说明 |
|------|------|------|
| `/webman/sso/synoSSO-1.0.0.js` | 200 OK | SDK 加载成功 |
| `/webman/sso/SSOOauth.cgi` | 302 | 重定向到 DSM 登录 |
| `/webman/sso/SSOAccessToken.cgi` | 200 | Token 交换端点正常 |

---

## 解决方案

### 方案 A: 配置 DSM SSO Server OAuth2 应用

**需要 DSM 管理员权限**

1. 登录 DSM: `https://chungjee.familyds.org:9843`
2. 打开 **SSO Server** 应用
3. 进入 **应用列表**
4. 编辑或创建应用:
   - 应用名称: `HIS2026`
   - App ID: `f48255f3491efa04bb2fca9ae8d5a246`
   - 授权类型: **OAuth 2.0**
   - 回调 URL: `https://chungjee.cc.cd:1159/auth/sso/callback`
5. 启用应用

### 方案 B: 修改前端使用 OAuth2 重定向

修改 `sso.ts` 使用直接重定向而非 SDK:

```typescript
export function login(): void {
  const params = new URLSearchParams({
    response_type: 'token',
    client_id: APP_ID,
    redirect_uri: REDIRECT_URI,
    scope: 'user_id'
  })
  
  window.location.href = `${SSO_SERVER}/oauth2/authorization?${params}`
}
```

### 方案 C: 使用 DSM Cookie 认证

如果用户已登录 DSM，可以通过后端代理获取 access_token:

```typescript
// 后端 API
POST /api/v1/auth/sso/login
Body: { username, password }

// 后端调用 SSO AccessToken.cgi 交换 token
```

---

## 当前状态

- **前端**: 代码已更新，等待 SSO Server 配置
- **后端**: Token 交换端点正常
- **数据库**: sso_user_mapping 表已创建
- **SSO Server**: 需要管理员配置 OAuth2 应用

---

## 后续步骤

1. 联系 DSM 管理员配置 OAuth2 应用
2. 或者采用方案 B/C 修改认证流程
3. 配置完成后重新测试

---

**调试人员**: AI Assistant  
**chrome-devtools MCP**: 已安装并可用
