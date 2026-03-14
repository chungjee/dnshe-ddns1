# SSO 调试指南 - chungjee.cc.cd

**日期**: 2026-03-13

---

## 当前状态

### ✅ 已完成
- SSL 证书已生成：`apps/web/.vite/chungjee.crt`
- Vite 配置已更新
- Vite 服务正常运行
- Chrome 已启动（带`--ignore-certificate-errors`）
- 网站可通过 curl 访问

### ❌ 待解决
- Chrome DevTools MCP 无法访问 HTTPS（证书不被信任）

---

## 手动完成 SSO 测试（推荐）

### 步骤 1: 在 Chrome 中接受证书

1. 打开 Chrome 浏览器
2. 访问：`https://chungjee.cc.cd:1159/login`
3. 看到证书警告页面
4. 点击 **"高级"**
5. 点击 **"继续前往 chungjee.cc.cd（不安全）"**

### 步骤 2: 测试 SSO 登录

1. 点击 **"统一身份认证登录"** 按钮
2. 在 SSO 弹窗中输入:
   - 用户名：`opencode`
   - 密码：`123456789aB`
3. 点击登录
4. 观察是否成功跳转回登录页或首页

### 步骤 3: 检查 Console 日志

按 `F12` 打开 DevTools，查看 Console:
- 应该看到 `[postMessage] 收到消息` 日志
- 应该看到 `SSO: 正在交换 token...` 日志
- 如果成功，会显示 `SSO: 登录成功，用户：xxx`

---

## 自动化测试（需要解决证书问题）

### 方案 A: 安装证书到系统钥匙串

```bash
# 1. 打开钥匙串访问
open /Applications/Utilities/Keychain\ Access.app

# 2. 双击 apps/web/.vite/chungjee.crt

# 3. 在"信任"部分，选择"始终信任"

# 4. 重启 Chrome
pkill "Google Chrome"
open -a "Google Chrome" https://chungjee.cc.cd:1159/login
```

### 方案 B: 修改 hosts 并使用 HTTP

暂时不可行，因为 Vite 配置为 HTTPS。

### 方案 C: 继续使用 localhost

修改 `apps/web/.env`:
```env
VITE_SSO_REDIRECT_URI=https://localhost:1159/auth/sso/callback
```

然后修改 SSO Server 配置，添加 localhost 到允许的 origin。

---

## 代码已准备就绪

### Login.tsx 已添加 postMessage 监听器

```typescript
React.useEffect(() => {
  const handlePostMessage = (event: MessageEvent) => {
    console.log('[postMessage] 收到消息:', event.origin, event.data)
    
    if (event.data && typeof event.data === 'string' 
        && event.data.includes('access_token=')) {
      const hash = event.data.split('#')[1]
      const params = new URLSearchParams(hash)
      const accessToken = params.get('access_token')
      const status = params.get('status')
      
      if (accessToken && status === 'login') {
        handleSSOCallback(accessToken)
      }
    }
  }
  
  window.addEventListener('message', handlePostMessage)
  return () => window.removeEventListener('message', handlePostMessage)
}, [])
```

---

## 验证清单

完成 SSO 登录后，应该看到：

- [ ] Console 显示 `[postMessage] 收到消息`
- [ ] Console 显示 `SSO: 正在交换 token...`
- [ ] Console 显示 `SSO: 登录成功，用户：opencode`
- [ ] 页面跳转到首页
- [ ] LocalStorage 中有 `auth_token` 和 `auth_user`

---

## 常见问题

### Q: 证书警告无法绕过
A: 确保点击了"高级"→"继续访问"

### Q: SSO 登录后回到登录页
A: 检查 Console 是否有错误，可能是 postMessage 未收到

### Q: Token 交换失败（401）
A: 检查后端服务是否运行，用户映射是否创建

---

**下一步**: 手动在 Chrome 中完成 SSO 登录测试，验证 postMessage 是否正常工作。
