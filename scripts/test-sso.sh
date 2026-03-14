#!/bin/bash
# SSO 集成测试脚本

echo "=== Synology SSO 集成测试 ==="
echo ""

# 1. 检查前端服务
echo "1. 检查前端服务 (端口 1159)..."
if curl -sk https://localhost:1159/auth/login | grep -q "高校房屋管理信息系统"; then
    echo "   ✅ 前端服务正常"
else
    echo "   ❌ 前端服务异常"
fi

# 2. 检查后端服务
echo "2. 检查后端服务 (端口 30000)..."
if curl -s http://localhost:30000/api/v1/auth/sso/config | grep -q "success"; then
    echo "   ✅ 后端服务正常"
else
    echo "   ❌ 后端服务异常"
fi

# 3. 检查 SSO Server 连接
echo "3. 检查 SSO Server 连接..."
if curl -sk https://chungjee.familyds.org:9843/ | grep -q "统一身份认证登录系统"; then
    echo "   ✅ SSO Server 可访问"
else
    echo "   ❌ SSO Server 不可访问"
fi

# 4. 检查 SSO SDK
echo "4. 检查 SSO SDK..."
if curl -sk https://chungjee.familyds.org:9843/webman/sso/synoSSO-1.0.0.js | grep -q "SYNOSSO"; then
    echo "   ✅ SSO SDK 可访问"
else
    echo "   ❌ SSO SDK 不可访问"
fi

# 5. 检查 Token 交换端点
echo "5. 检查 Token 交换端点..."
RESPONSE=$(curl -s 'http://localhost:30000/api/v1/auth/sso/exchange?access_token=test')
if echo "$RESPONSE" | grep -q "Token 已过期或无效"; then
    echo "   ✅ Token 交换端点正常 (预期返回无效 token 错误)"
else
    echo "   ❌ Token 交换端点异常"
    echo "   响应：$RESPONSE"
fi

# 6. 检查数据库连接
echo "6. 检查数据库 SSO 映射..."
mysql -h 192.168.1.141 -u zhanglj -p'19781206aB*#' his2026 -e "SELECT COUNT(*) as count FROM sso_user_mapping WHERE is_active=1;" 2>/dev/null | grep -q "count"
if [ $? -eq 0 ]; then
    echo "   ✅ 数据库连接正常，SSO 映射表可访问"
else
    echo "   ❌ 数据库连接异常"
fi

echo ""
echo "=== 测试完成 ==="
echo ""
echo "下一步操作："
echo "1. 在 Synology DSM SSO Server 管理后台确认应用配置："
echo "   - 应用 ID: f48255f3491efa04bb2fca9ae8d5a246"
echo "   - 回调 URL: https://chungjee.cc.cd:1159/auth/sso/callback"
echo "   - 应用状态：已启用"
echo ""
echo "2. 访问 https://localhost:1159/auth/login 测试 SSO 登录"
