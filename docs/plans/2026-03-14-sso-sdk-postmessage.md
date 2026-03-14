# Synology SSO SDK + PostMessage 实现方案

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 实现基于 Synology SSO SDK 的认证流程，通过回调函数接收 access_token，支持 postMessage 作为备用机制

**Architecture:** 使用官方 Synology SSO JavaScript SDK (`synoSSO-1.0.0.js`)，通过 SDK 的回调函数机制接收登录结果。当 SDK 回调返回 `status: 'login'` 时，获取 `access_token` 并调用后端交换接口。

**Tech Stack:** React 18, TypeScript, Synology SSO SDK, Vite

---

## 任务分解

### Task 1: 检查当前 sso.ts 实现并添加详细调试日志

**Files:**
- Modify: `apps/web/src/services/sso.ts`

**Step 1: 阅读当前 sso.ts 实现**

```bash
# 查看当前 sso.ts 文件
cat apps/web/src/services/sso.ts
```

**Step 2: 分析当前实现的问题**

根据文档和调试日志，当前实现：
1. ✅ 加载 SDK 脚本成功
2. ✅ 调用 `SYNOSSO.init()` 初始化
3. ✅ 调用 `SYNOSSO.login()` 打开登录弹窗
4. ✅ SDK 回调函数被触发
5. ❌ 回调函数返回 `status: iframe_query_status_not_support_any_more`
6. ❌ 代码逻辑将此状态视为错误，回退到重定向方式

**关键发现**：
根据 Synology SSO 文档第 3.2 节，回调函数的响应格式为：
- `status: 'login'` - 用户已登录，包含 `access_token`
- `status: 'not_login'` - 用户未登录
- `status: 'ERR_STRING'` - 发生错误

当前返回的 `iframe_query_status_not_support_any_more` 不是文档中定义的状态，但 SDK 仍然调用了回调函数。

**Step 3: 判断问题所在**

问题可能是：
1. **SDK 版本问题**：DSM 的 SDK 版本较旧，返回了非标准状态
2. **配置问题**：DSM SSO 配置不完整，导致无法正常登录
3. **浏览器兼容性**：某些浏览器限制了 iframe 或弹窗行为

**Step 4: 验证假设**

根据之前的调试，有一次成功获取到了 access_token（`7ebrc6Wb73aN04369aj96502171Sb7ccV404ccd0`），说明：
- DSM 配置基本正确
- 回调 URL 配置正确
- 认证流程可以成功

**结论**：SDK 可以正常工作，问题可能是回调函数的错误处理逻辑过于严格。

---

### Task 2: 修改 sso.ts - 修复 SDK 回调处理逻辑

**Files:**
- Modify: `apps/web/src/services/sso.ts:53-76`

**Step 1: 编写修改方案**

根据文档，SDK 回调函数应该接收 `response.status`，可能的值为：
- `'login'` - 登录成功
- `'not_login'` - 未登录
- `'ERR_STRING'` - 错误

但实际调试发现返回了 `'iframe_query_status_not_support_any_more'`，这可能是 DSM 的一个状态码，表示当前登录方式不被支持，但用户仍然可以登录。

**修改逻辑**：
1. 不要将未知状态视为错误
2. 检查 `response.access_token` 是否存在，如果存在就认为登录成功
3. 只有当 `access_token` 不存在且状态不是 `'login'` 时才视为失败

**Step 2: 修改代码**

```typescript
// 旧代码
if (response.status === 'login' && response.access_token) {
  resolve(response)
} else if (response.status === 'not_login') {
  reject(new Error('用户未登录或取消登录'))
} else {
  reject(new Error('SSO 登录失败'))
}

// 新代码
if (response.access_token) {
  // 只要 access_token 存在，就认为登录成功
  resolve(response)
} else if (response.status === 'not_login') {
  reject(new Error('用户未登录或取消登录'))
} else {
  // 其他状态（包括 iframe_query_status_not_support_any_more）视为登录失败
  reject(new Error(`SSO 登录失败: ${response.status}`))
}
```

**Step 3: 更新 todo 列表**

将此任务标记为进行中。

---

### Task 3: 测试修改后的 SDK 方式

**Files:**
- `apps/web/src/services/sso.ts`

**Step 1: 启动开发服务器**

```bash
cd apps/web && pnpm dev
```

**Step 2: 打开浏览器并访问登录页面**

URL: `https://chungjee.cc.cd:1159/login`

**Step 3: 点击"统一身份认证登录"按钮**

**Step 4: 观察控制台输出**

预期输出：
```
[SSO-DEBUG] [INIT] 开始加载 SSO SDK
[SSO-DEBUG] [INIT] SDK 脚本加载成功
[SSO-DEBUG] [POPUP] 开始 SDK 登录流程
[SSO-DEBUG] [POPUP] 调用 SYNOSSO.login()
[SSO-DEBUG] [CALLBACK] 收到 SDK 回调
[SSO-DEBUG] [CALLBACK] 登录成功，返回 token
```

**Step 5: 输入用户名和密码**

用户名: `opencode`
密码: `123456789aB`

**Step 6: 验证登录成功**

如果登录成功，页面应该跳转到首页，并显示用户信息。

如果仍然失败，查看控制台输出的错误信息。

---

### Task 4: 验证 postMessage 机制（如果 SDK 回调失败）

**Files:**
- `apps/web/src/services/sso.ts`

**Step 1: 检查 DSM 是否通过 postMessage 发送 token**

根据 Synology SSO 文档，SDK 回调是主要机制。如果回调失败，可以尝试监听 postMessage 作为备用方案。

**Step 2: 添加 postMessage 监听**

在 `loginWithPopup()` 函数中添加：

```typescript
// 监听 postMessage 事件
window.addEventListener('message', (event) => {
  console.log('[SSO-DEBUG] [POSTMESSAGE] 收到消息', {
    origin: event.origin,
    data: event.data,
  })
  
  // 验证消息来源
  if (event.origin === SSO_CONFIG.oauthserver_url) {
    // 检查消息数据
    if (event.data && event.data.access_token) {
      console.log('[SSO-DEBUG] [POSTMESSAGE] 收到 access_token')
      resolve(event.data)
    }
  }
})
```

**Step 3: 测试 postMessage**

如果 SDK 回调失败，检查控制台是否有 postMessage 输出。

---

### Task 5: 添加前端页面调试信息

**Files:**
- Modify: `apps/web/src/pages/auth/Login.tsx`

**Step 1: 在登录页面添加调试信息**

```typescript
useEffect(() => {
  console.log('[LOGIN-PAGE] 页面加载完成')
  console.log('[LOGIN-PAGE] window.SYNOSSO:', window.SYNOSSO)
}, [])
```

**Step 2: 在 handleSsoLogin 函数中添加调试**

```typescript
const handleSsoLogin = async () => {
  console.log('[LOGIN-PAGE] SSO 登录按钮被点击')
  setSsoLoading(true)
  try {
    console.log('[LOGIN-PAGE] 调用 ssoLogin()')
    await ssoLogin()
    console.log('[LOGIN-PAGE] ssoLogin() 执行完成')
  } catch (error: any) {
    console.log('[LOGIN-PAGE] SSO 登录失败:', error.message)
    setSsoLoading(false)
    message.error(error.message || 'SSO 登录失败，请重试')
  }
}
```

---

### Task 6: 测试完整流程

**Step 1: 从登录页面开始**

1. 访问 `https://chungjee.cc.cd:1159/login`
2. 点击"统一身份认证登录"按钮
3. 输入用户名 `opencode` 和密码 `123456789aB`
4. 点击登录

**Step 2: 观察整个流程的日志**

预期流程：
1. Login 页面显示
2. 点击按钮 -> `handleSsoLogin()` 被调用
3. `ssoLogin()` 执行 -> `initSSO()` 加载 SDK
4. SDK 加载成功 -> `loginWithPopup()` 执行
5. `SYNOSSO.login()` 打开 DSM 登录弹窗
6. 用户输入用户名密码
7. DSM 认证成功
8. SDK 回调函数被调用
9. 回调函数返回 `access_token`
10. `exchangeToken()` 被调用
11. 后端验证 token
12. 用户登录成功，跳转到首页

**Step 3: 检查常见问题**

如果流程在某一步失败：

1. **SDK 加载失败**：检查网络连接，确保可以访问 DSM SSO 服务器
2. **SYNOSSO 未定义**：检查 SDK 是否正确加载
3. **回调未触发**：检查 DSM 配置是否正确
4. **access_token 不存在**：检查回调函数逻辑
5. **token 交换失败**：检查后端接口是否正常

---

### Task 7: 配置 DSM SSO 应用（如果需要）

**如果以上测试失败，需要检查 DSM 配置：**

1. 登录 DSM 管理界面
2. 进入"控制面板" -> "SSO 服务"
3. 检查应用配置：
   - App ID: `f48255f3491efa04bb2fca9ae8d5a246`
   - 回调 URL: `https://chungjee.cc.cd:1159/auth/sso/callback`
   - 授权用户: 确保 `opencode` 用户已授权
4. 检查 SSO 服务设置：
   - 启用 SSO 服务
   - 允许 iframe 嵌入（如果使用 SDK 方式）

---

## 执行计划

**推荐使用 subagent-driven-development 方式执行此计划：**

1. 我将 dispatch 一个 subagent 执行 Task 1-2
2. 审查 subagent 的实现
3. 继续执行 Task 3-7

**是否同意此计划？**
