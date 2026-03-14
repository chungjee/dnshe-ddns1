# SSO 调试指南

## 快速调试

### 1. 访问测试页面

打开浏览器访问：`http://localhost:1159/sso-test.html`

该页面提供：
- SDK 状态检查
- SSO 登录测试按钮
- Token 交换测试
- 实时日志输出

### 2. 使用 Chrome DevTools 监控

#### 步骤 1: 打开 DevTools
- 按 `F12` 或 `Cmd+Option+I` (Mac) / `Ctrl+Shift+I` (Windows)

#### 步骤 2: 加载监控脚本
在 Console 中粘贴并运行：
```javascript
// 访问 http://localhost:1159/sso-monitor.js 并复制内容
// 或者直接运行以下代码：
(function() {
  console.log('[SSO Monitor] 启动监控...');
  
  // 监控网络请求
  const originalFetch = window.fetch;
  window.fetch = function(...args) {
    const url = args[0]?.toString();
    if (url?.includes('sso') || url?.includes('auth')) {
      console.log('[SSO Fetch]', url);
    }
    return originalFetch.apply(this, args);
  };
  
  console.log('[SSO Monitor] 监控已启动');
})();
```

#### 步骤 3: 执行 SSO 登录
- 点击登录页面的 "统一身份认证登录" 按钮
- 观察 Console 和 Network 标签

### 3. 检查关键点

#### Console 标签 - 查找以下日志：
```
SSO: 正在交换 token...
SSO 登录成功，用户: xxx
SSO 登录错误: xxx
```

#### Network 标签 - 检查以下请求：
1. `synoSSO-1.0.0.js` - SDK 加载 (应该 200 OK)
2. `/api/v1/auth/sso/exchange` - Token 交换 (应该 200 OK)

## 常见问题诊断

### 问题 1: SDK 加载失败

**症状**: 点击 SSO 登录按钮后无反应

**检查**:
```javascript
// 在 Console 运行
console.log('SDK 状态:', window.SYNOSSO ? '已加载' : '未加载');
```

**解决**:
1. 检查 SSO Server 是否可访问
2. 运行：`curl -I https://chungjee.familyds.org:9843/webman/sso/synoSSO-1.0.0.js`

### 问题 2: Token 交换失败 (401)

**症状**: SSO 登录成功，但后端返回 401

**可能原因**:
1. SSO 用户未在 `sso_user_mapping` 表中创建映射
2. access_token 已过期

**检查**:
```bash
# 检查用户映射
docker exec his2026-mysql-master mysql -uroot -phis2026_root his2026 \
  -e "SELECT * FROM sso_user_mapping;"
```

**解决**: 创建用户映射
```sql
INSERT INTO sso_user_mapping 
  (sso_user_id, sso_user_name, his_user_id, his_username, real_name, role_id, user_type, is_active) 
VALUES 
  (YOUR_SSO_USER_ID, 'sso_user', 1, 'admin', '管理员', 1, 'admin', TRUE);
```

### 问题 3: 重定向后登录失败

**症状**: SSO 登录后重定向回应用，但显示登录失败

**检查**:
1. URL hash 是否包含 `access_token=`
2. Console 是否有错误信息

**解决**:
1. 确认 `redirect_uri` 与 SSO Server 注册的一致
2. 检查 `SsoCallback.tsx` 是否正确处理 hash 参数

## API 端点测试

### 获取 SSO 配置
```bash
curl http://localhost:30000/api/v1/auth/sso/config
```

期望响应：
```json
{
  "success": true,
  "data": {
    "ssoEnabled": true,
    "ssoServerUrl": "https://chungjee.familyds.org:9843",
    "appId": "***a246"
  }
}
```

### 测试 Token 交换
```bash
curl "http://localhost:30000/api/v1/auth/sso/exchange?access_token=YOUR_TOKEN"
```

期望响应：
```json
{
  "success": true,
  "data": {
    "user": { ... },
    "token": "JWT_TOKEN"
  }
}
```

## 日志位置

### 前端日志
- Chrome DevTools Console
- 搜索关键词：`SSO`

### 后端日志
- 开发模式：终端输出
- 生产模式：Docker 日志
  ```bash
  docker logs his2026-api | grep SSO
  ```

## 调试工具

| 文件 | 用途 | 访问方式 |
|------|------|----------|
| `sso-test.html` | SSO 功能测试页面 | `http://localhost:1159/sso-test.html` |
| `sso-monitor.js` | 网络请求监控脚本 | 在 Console 手动加载 |
| `SSO_INTEGRATION_TEST.md` | 完整集成测试指南 | 查看文档 |

## 联系支持

如果以上步骤无法解决问题，请收集以下信息：

1. Chrome DevTools Console 完整输出
2. Network 标签中失败请求的详情
3. 后端日志中 SSO 相关错误
4. SSO Server 版本和配置

更新日期：2026-03-13
