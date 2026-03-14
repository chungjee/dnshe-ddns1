#!/bin/bash
# SSO API 调试脚本

echo "╔══════════════════════════════════════════════════════════════╗"
echo "║              SSO 集成 API 调试报告                           ║"
echo "╚══════════════════════════════════════════════════════════════╝"
echo ""

SSO_SERVER="https://chungjee.familyds.org:9843"
APP_ID="f48255f3491efa04bb2fca9ae8d5a246"
API_URL="http://localhost:30000"
WEB_URL="http://localhost:1159"

echo "1. 检查后端服务..."
if curl -s "${API_URL}/api/v1/auth/sso/config" > /dev/null 2>&1; then
  echo "   ✓ API 服务正常 (${API_URL})"
else
  echo "   ✗ API 服务不可用"
fi

echo ""
echo "2. 检查前端服务..."
if curl -s "${WEB_URL}/login" > /dev/null 2>&1; then
  echo "   ✓ Web 服务正常 (${WEB_URL})"
else
  echo "   ✗ Web 服务不可用"
fi

echo ""
echo "3. 检查 SSO Server 连接..."
if curl -sk "${SSO_SERVER}/" > /dev/null 2>&1; then
  echo "   ✓ SSO Server 可访问 (${SSO_SERVER})"
else
  echo "   ✗ SSO Server 不可访问"
fi

echo ""
echo "4. 检查 SSO SDK..."
SDK_STATUS=$(curl -sk -o /dev/null -w "%{http_code}" "${SSO_SERVER}/webman/sso/synoSSO-1.0.0.js")
if [ "$SDK_STATUS" = "200" ]; then
  echo "   ✓ SDK 可访问 (HTTP ${SDK_STATUS})"
else
  echo "   ✗ SDK 不可访问 (HTTP ${SDK_STATUS})"
fi

echo ""
echo "5. 检查 OAuth 端点..."
OAUTH_STATUS=$(curl -sk -o /dev/null -w "%{http_code}" "${SSO_SERVER}/webman/sso/SSOOauth.cgi?app_id=${APP_ID}&scope=user_id")
if [ "$OAUTH_STATUS" = "302" ] || [ "$OAUTH_STATUS" = "200" ]; then
  echo "   ✓ OAuth 端点正常 (HTTP ${OAUTH_STATUS})"
else
  echo "   ✗ OAuth 端点异常 (HTTP ${OAUTH_STATUS})"
fi

echo ""
echo "6. 检查 Token 交换端点..."
TOKEN_RESPONSE=$(curl -s "${API_URL}/api/v1/auth/sso/exchange?access_token=test")
if echo "$TOKEN_RESPONSE" | grep -q "Token 已过期或无效"; then
  echo "   ✓ Token 验证逻辑正常（无效 token 返回 401）"
else
  echo "   ✗ Token 验证异常"
  echo "   响应：$TOKEN_RESPONSE"
fi

echo ""
echo "7. 获取 SSO 配置..."
CONFIG_RESPONSE=$(curl -s "${API_URL}/api/v1/auth/sso/config")
echo "   响应：$CONFIG_RESPONSE" | head -c 200

echo ""
echo ""
echo "8. 检查 SSO Server 认证端点..."
AUTH_STATUS=$(curl -sk -o /dev/null -w "%{http_code}" "${SSO_SERVER}/webman/sso/SSOAccessToken.cgi?action=exchange&access_token=test&app_id=${APP_ID}")
echo "   Token 验证端点：HTTP ${AUTH_STATUS}"

echo ""
echo "═══════════════════════════════════════════════════════════════"
echo "调试完成！"
echo ""
echo "下一步："
echo "1. 访问 http://localhost:1159/login 手动测试 SSO 登录"
echo "2. 打开浏览器 DevTools (F12) 查看 Console 和 Network 日志"
echo "3. 在 Console 运行：console.log('SYNOSSO:', window.SYNOSSO)"
