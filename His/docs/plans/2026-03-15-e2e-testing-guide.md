# E2E 测试指南

## 测试框架
- **Playwright** - 用于前端 E2E 测试
- **Jest** - 用于后端单元测试和集成测试

## 运行测试

### 前端 E2E 测试
```bash
cd apps/web

# 运行所有 E2E 测试
pnpm test:e2e

# 有头模式运行 (显示浏览器)
pnpm test:e2e:headed

# UI 模式运行
pnpm test:e2e:ui
```

### 后端 API 测试
```bash
cd apps/api

# 运行单元测试
pnpm test

# 运行覆盖率测试
pnpm test:cov

# 运行 E2E 测试
pnpm test:e2e
```

## 测试用例

### 核心功能测试 (core-features.spec.ts)
- 登录认证
- 校区管理
- 楼栋管理
- 房间管理
- 导航测试

### API 安全测试 (api-security.spec.ts)
- 请求限流
- 权限控制
- Token 验证

## 测试报告

测试完成后会在 `playwright-report/` 目录生成 HTML 报告。

