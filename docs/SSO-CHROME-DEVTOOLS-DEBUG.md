# SSO Chrome DevTools 调试报告

**调试日期**: 2026-03-13  
**调试工具**: chrome-devtools MCP

---

## 调试过程

### 1. 页面加载 ✅
```
导航到：https://localhost:1159/login
截图：显示登录页面正常
SSO SDK: 加载成功
```

### 2. 点击 SSO 登录 ✅
```
点击按钮：统一身份认证登录
结果：打开 SSO 弹窗
弹窗 URL: https://chungjee.familyds.org:9843/?scope=user_id&redirect_uri=...
```

### 3. 输入 credentials ✅
```
用户名：opencode
密码：123456789aB
结果：登录成功
```

### 4. SSO 回调 ⚠️
```
SSO Server 生成 access_token: 35b2xe9208dL4l92cb005a5gd4584ff02ac91e53
SSO Server 尝试通过 postMessage 发送给父页面
父页面未收到消息
```

---

## 核心问题

### postMessage Origin 不匹配

SSO Server 返回的 HTML 包含：
```javascript
window.opener.postMessage(subIframe.src, 'https://chungjee.cc.cd:1159')
```

其中 `subIframe.src` 是：
```
https://chungjee.cc.cd:1159/auth/sso/callback#access_token=xxx&status=login&state=xxx
```

**问题**: 
- postMessage 的 target origin 是 `https://chungjee.cc.cd:1159`
- 但开发环境实际运行在 `https://localhost:1159`
- Chrome 安全策略阻止了跨 origin 的 postMessage

---

## 证据

### 1. 网络请求分析
```
GET /webman/sso/SSOOauth.cgi?scope=user_id&redirect_uri=...
Status: 200

Response HTML:
window.onload = function() {
    var subIframe = window.document.createElement('iframe');
    subIframe.src = 'https://chungjee.cc.cd:1159/auth/sso/callback#access_token=35b2xe9208dL4l92cb005a5gd4584ff02ac91e53&status=login&state=y28byhxpyo';
    
    if(false){
        window.parent.postMessage(subIframe.src, 'https://chungjee.cc.cd:1159')
    } else {
        window.opener.postMessage(subIframe.src, 'https://chungjee.cc.cd:1159')
    }
}
```

### 2. 主页面 Console
```
[SSO] Callback 响应：[object Object]  // SDK 返回 iframe_query_status_not_support_any_more
SSO Callback 响应：[object Object]
// 没有收到 postMessage 日志
```

### 3. 本地存储状态
```
auth_token: 不存在
auth_user: 不存在
```

---

## 解决方案

### 方案 A: 修改 hosts 使用 production origin（推荐）

1. 修改 `/etc/hosts`:
```
127.0.0.1    chungjee.cc.cd
```

2. 使用 HTTPS 访问 `https://chungjee.cc.cd:1159`

3. SSO Server 的 redirect_uri 和 postMessage target 就能正确匹配

### 方案 B: 修改 SSO Server 配置

在 SSO Server 中添加开发环境的 origin 到白名单。

### 方案 C: 使用 OAuth2 重定向而非 SDK

不依赖 postMessage，直接使用 URL 重定向：

```typescript
export function login(): void {
  const params = new URLSearchParams({
    response_type: 'token',
    client_id: APP_ID,
    redirect_uri: window.location.origin + '/auth/sso/callback',
    scope: 'user_id'
  })
  window.location.href = `${SSO_SERVER}/oauth2/authorization?${params}`
}
```

---

## 代码已修改

`apps/web/src/pages/auth/Login.tsx`

添加了 postMessage 监听器（开发环境临时方案）：
- 接收任意 origin 的消息
- 解析 access_token
- 调用 token 交换 API

---

## 下一步

1. **推荐**: 修改 hosts 使用 chungjee.cc.cd 访问本地开发环境
2. 或者联系 SSO Server 管理员添加开发环境 origin 白名单
3. 或者采用方案 C 使用 OAuth2 重定向方式

---

**调试人员**: AI Assistant (使用 chrome-devtools MCP)
