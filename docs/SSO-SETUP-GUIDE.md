# Synology SSO Server 配置指南

## 问题诊断结果

当前 SSO Server 返回错误：
```
Invalid SSO client application. Please go to Application List page and try to add the application again.
```

**原因**：应用 `f48255f3491efa04bb2fca9ae8d5a246` 在 SSO Server 中未正确配置或已失效。

---

## 配置步骤

### 步骤 1：登录 DSM 管理后台

访问：`https://chungjee.familyds.org:9843`

使用管理员账号登录。

---

### 步骤 2：打开 SSO Server 应用

1. 在 DSM 桌面中找到 **SSO Server** 应用
2. 点击进入 SSO Server 管理界面

---

### 步骤 3：检查/创建应用

#### 3.1 如果应用已存在

1. 进入 **应用列表** (Application List)
2. 找到名为 `HIS2026` 或类似的应用
3. 点击 **编辑**
4. 确认以下配置：
   - **应用名称**: `HIS2026`
   - **App ID**: `f48255f3491efa04bb2fca9ae8d5a246`
   - **回调 URL**: `https://chungjee.cc.cd:1159/auth/sso/callback` ⚠️ 必须完全一致
   - **状态**: ✅ 已启用

#### 3.2 如果应用不存在，需要新建

1. 点击 **添加** 或 **创建应用**
2. 填写以下信息：

| 字段 | 值 |
|------|-----|
| 应用名称 | `HIS2026` |
| 应用描述 | `高校房屋管理信息系统` |
| App ID | 使用现有 ID: `f48255f3491efa04bb2fca9ae8d5a246` |
| 生成新 ID | 如果现有 ID 不可用，可生成新 ID 并更新代码 |

3. **OAuth 配置**:
   - **授权类型**: 选择 `Implicit Grant` (隐式授权) 或 `Authorization Code`
   - **回调 URL**: `https://chungjee.cc.cd:1159/auth/sso/callback`
   - **范围 (Scope)**: `user_id` (必需)

4. **保存**并**启用**应用

---

### 步骤 4：检查目录服务

1. 进入 SSO Server 的 **目录服务** 设置
2. 确认 LDAP/AD 连接状态正常
3. 确保用户 `opencode` 在目录服务中存在

**测试用户登录**:
- 用户名：`opencode`
- 密码：`123456789aB`

---

### 步骤 5：保存配置并测试

1. 点击 **保存** 所有配置
2. 记录应用 App ID（如果生成了新的）
3. 测试 SSO 登录

---

## 本地代码配置更新

如果 App ID 发生变化，需要更新以下文件：

### apps/web/.env
```env
VITE_SSO_SERVER_URL=https://chungjee.familyds.org:9843
VITE_SSO_APP_ID=<新的 App ID>
VITE_SSO_REDIRECT_URI=https://chungjee.cc.cd:1159/auth/sso/callback
```

### apps/web/.env.production
```env
VITE_SSO_SERVER_URL=https://chungjee.familyds.org:9843
VITE_SSO_APP_ID=<新的 App ID>
VITE_SSO_REDIRECT_URI=https://chungjee.cc.cd:1159/auth/sso/callback
```

### apps/api/.env
```env
SSO_SERVER_URL=https://chungjee.familyds.org:9843
SSO_APP_ID=<新的 App ID>
```

更新后重启服务：
```bash
# 重启前端
pkill -f vite
cd apps/web && pnpm dev &

# 重启后端
pkill -f nest
cd apps/api && pnpm start:dev &
```

---

## 测试 SSO 登录

### 方式 1：浏览器测试

1. 访问：`https://localhost:1159/auth/login`
2. 点击 "统一身份认证登录" 按钮
3. SSO 弹窗会打开
4. 输入 DSM 账号密码：
   - 用户名：`opencode`
   - 密码：`123456789aB`
5. 登录成功后，弹窗应自动关闭并重定向回应用

### 方式 2：使用测试脚本

```bash
bash scripts/test-sso.sh
```

---

## 常见问题排查

### 问题 1：Invalid SSO client application
**原因**: 应用未配置或 App ID 不匹配
**解决**: 在 SSO Server 中重新添加应用，确保 App ID 一致

### 问题 2：redirect_uri_mismatch
**原因**: 回调 URL 不一致
**解决**: 确保 SSO Server 中配置的回调 URL 与代码中的完全一致

### 问题 3：无法登录 DSM
**原因**: 目录服务连接失败或用户不存在
**解决**: 检查 LDAP/AD 连接，确认用户存在

### 问题 4：Token 验证失败
**原因**: Token 过期或无效
**解决**: 检查 Token 有效期，重新获取 Token

---

## 联系信息

如果配置过程中遇到问题，请检查：
1. DSM 系统日志
2. SSO Server 日志
3. 应用后端日志：`tail -f /tmp/api-dev.log`
4. 前端控制台日志（浏览器 F12）

---

## 配置检查清单

完成配置后，请确认：

- [ ] SSO Server 应用已创建
- [ ] App ID 已记录并更新到代码
- [ ] 回调 URL 配置完全一致
- [ ] 应用状态为"已启用"
- [ ] 目录服务连接正常
- [ ] 测试用户 `opencode` 存在
- [ ] 前端 `.env` 已更新
- [ ] 后端 `.env` 已更新
- [ ] 服务已重启

---

最后更新：2026-03-12
