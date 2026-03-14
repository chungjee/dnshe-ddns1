#!/bin/bash
# SSO 配置检查和验证脚本

echo "=============================================="
echo "  Synology SSO 配置检查工具"
echo "=============================================="
echo ""

# 颜色定义
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 检查结果计数
PASS=0
FAIL=0
WARN=0

# 检查函数
check_result() {
    if [ $1 -eq 0 ]; then
        echo -e "${GREEN}✅ $2${NC}"
        ((PASS++))
    else
        echo -e "${RED}❌ $2${NC}"
        ((FAIL++))
    fi
}

warn_result() {
    echo -e "${YELLOW}⚠️  $1${NC}"
    ((WARN++))
}

# 1. 检查服务状态
echo "📋 服务状态检查"
echo "----------------------------------------------"

# 检查前端
curl -sk https://localhost:1159/auth/login 2>/dev/null | grep -q "高校房屋管理信息系统"
check_result $? "前端服务 (端口 1159)"

# 检查后端
curl -s http://localhost:30000/api/v1/auth/sso/config 2>/dev/null | grep -q "success"
check_result $? "后端服务 (端口 30000)"

# 检查 SSO Server
curl -sk https://chungjee.familyds.org:9843/ 2>/dev/null | grep -q "统一身份认证登录系统"
check_result $? "SSO Server 连接"

# 检查 SSO SDK
curl -sk https://chungjee.familyds.org:9843/webman/sso/synoSSO-1.0.0.js 2>/dev/null | grep -q "SYNOSSO"
check_result $? "SSO SDK 可访问"

echo ""

# 2. 检查配置文件
echo "📁 配置文件检查"
echo "----------------------------------------------"

# 前端 .env
if [ -f "apps/web/.env" ]; then
    if grep -q "VITE_SSO_REDIRECT_URI=https://chungjee.cc.cd:1159/auth/sso/callback" apps/web/.env; then
        check_result 0 "前端 .env - redirect_uri 正确"
    else
        check_result 1 "前端 .env - redirect_uri 配置"
        warn_result "建议设置：VITE_SSO_REDIRECT_URI=https://chungjee.cc.cd:1159/auth/sso/callback"
    fi
    
    if grep -q "VITE_SSO_APP_ID=f48255f3491efa04bb2fca9ae8d5a246" apps/web/.env; then
        check_result 0 "前端 .env - App ID 正确"
    else
        check_result 1 "前端 .env - App ID 配置"
    fi
else
    check_result 1 "前端 .env 文件存在"
fi

# 后端 .env
if [ -f "apps/api/.env" ]; then
    if grep -q "SSO_APP_ID=f48255f3491efa04bb2fca9ae8d5a246" apps/api/.env; then
        check_result 0 "后端 .env - App ID 正确"
    else
        check_result 1 "后端 .env - App ID 配置"
    fi
    
    if grep -q "SSO_SERVER_URL=https://chungjee.familyds.org:9843" apps/api/.env; then
        check_result 0 "后端 .env - SSO Server URL 正确"
    else
        check_result 1 "后端 .env - SSO Server URL 配置"
    fi
else
    check_result 1 "后端 .env 文件存在"
fi

echo ""

# 3. 检查数据库
echo "🗄️ 数据库检查"
echo "----------------------------------------------"

# 检查 SSO 映射表
mysql -h 192.168.1.141 -u zhanglj -p'19781206aB*#' his2026 -e "SELECT COUNT(*) FROM sso_user_mapping;" 2>/dev/null
if [ $? -eq 0 ]; then
    check_result 0 "SSO 用户映射表存在"
    
    # 显示现有映射
    echo ""
    echo "现有 SSO 用户映射:"
    mysql -h 192.168.1.141 -u zhanglj -p'19781206aB*#' his2026 -e "SELECT sso_user_id, sso_user_name, his_user_id, his_username FROM sso_user_mapping WHERE is_active=1;" 2>/dev/null | column -t
else
    check_result 1 "SSO 用户映射表访问"
fi

echo ""

# 4. API 端点测试
echo "🔌 API 端点测试"
echo "----------------------------------------------"

# Token 交换端点
RESPONSE=$(curl -s 'http://localhost:30000/api/v1/auth/sso/exchange?access_token=test' 2>/dev/null)
if echo "$RESPONSE" | grep -q "Token 已过期或无效"; then
    check_result 0 "Token 交换端点正常工作"
else
    check_result 1 "Token 交换端点"
    echo "   响应：$RESPONSE"
fi

echo ""

# 5. 总结
echo "=============================================="
echo "  检查总结"
echo "=============================================="
echo -e "${GREEN}通过：$PASS${NC}"
echo -e "${RED}失败：$FAIL${NC}"
echo -e "${YELLOW}警告：$WARN${NC}"
echo ""

if [ $FAIL -eq 0 ]; then
    echo -e "${GREEN}✅ 所有检查项通过！${NC}"
    echo ""
    echo "下一步操作："
    echo "1. 登录 DSM SSO Server 管理后台"
    echo "   地址：https://chungjee.familyds.org:9843"
    echo ""
    echo "2. 在 SSO Server 中确认应用配置："
    echo "   - 应用名称：HIS2026"
    echo "   - App ID: f48255f3491efa04bb2fca9ae8d5a246"
    echo "   - 回调 URL: https://chungjee.cc.cd:1159/auth/sso/callback"
    echo "   - 状态：已启用"
    echo ""
    echo "3. 测试 SSO 登录："
    echo "   访问：https://localhost:1159/auth/login"
    echo "   点击'统一身份认证登录'按钮"
    echo ""
else
    echo -e "${RED}❌ 存在失败项，请先修复上述问题！${NC}"
    echo ""
    echo "详细配置指南请查看：docs/SSO-SETUP-GUIDE.md"
fi

echo ""
