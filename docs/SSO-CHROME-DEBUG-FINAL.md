# SSO Chrome DevTools 调试最终报告

**日期**: 2026-03-13  
**调试工具**: chrome-devtools MCP  
**测试 URL**: https://chungjee.cc.cd:1159

---

## 调试过程

### 1. 环境准备 ✅
- Vite 服务正常运行在 https://chungjee.cc.cd:1159
- SSL 证书已生成并配置
- Chrome DevTools 连接成功

### 2. SSO SDK 测试 ⚠️
- SSO SDK (`synoSSO-1.0.0.js`) 成功加载
- `SYNOSSO.login()` 调用成功打开弹窗
- 但 callback 返回：`iframe_query_status_not_support_any_more`
- **结论**: SDK 方式不适用于当前 SSO Server 版本

### 3. 直接 URL 测试 ❌
- 尝试 `SSOLogin.cgi`: 返回 404 页面不存在
- 尝试 `oauth2/authorization`: 返回 404 页面不存在
- **结论**: SSO Server 未启用 OAuth2 功能

### 4. 后端配置验证 ✅
- `/api/v1/auth/sso/config` 返回正确配置
- SSO Server URL: `https://chungjee.familyds.org:9843`
- App ID: `f48255f3491efa04bb2fca9ae8d5a246`

---

## 根本原因

**Synology SSO Server 未启用 OAuth2 应用**

当前配置的应用是传统的 SSO 应用，不支持：
1. OAuth2 Authorization Code Flow
2. OAuth2 Implicit Grant Flow  
3. 现代 JavaScript SDK 回调方式

---

## 解决方案

### 必须在 DSM SSO Server 中执行：

1. **登录 DSM**: `https://chungjee.familyds.org:9843`
2. **打开 SSO Server 应用**
3. **进入"应用列表"**
4. **编辑现有应用或创建新应用**:
   - 应用名称: `HIS2026`
   - **启用 OAuth 2.0**
   - 客户端 ID: `f48255f3491efa04bb2fca9ae8d5a246`
   - 重定向 URI: `https://chungjee.cc.cd:1159/auth/sso/callback`
   - 授权类型: 勾选 **Implicit Grant** 或 **Authorization Code**

### 验证 OAuth2 是否启用：

```bash
curl -sk "https://chungjee.familyds.org:9843/oauth2/authorization?response_type=token&client_id=f48255f3491efa04bb2fca9ae8d5a246&redirect_uri=https://test"
```

应该返回 200 或 302，而不是 404。

---

## 代码状态

✅ 所有前端和后端代码已就绪  
✅ postMessage 监听器已添加  
✅ Token 交换逻辑已实现  
✅ 用户映射表已创建

**等待 SSO Server OAuth2 启用后即可正常工作**

---

**调试人员**: AI Assistant  
**chrome-devtools MCP**: 已成功使用
