# Synology SSO Server API 学习笔记

> 基于官方文档：Synology SSO API Guide  
> 文档版本：2023  
> 协议基础：OAuth 2.0

---

## 📋 目录

1. [API 架构概述](#1-api-架构概述)
2. [认证机制](#2-认证机制)
3. [JavaScript SDK 使用](#3-javascript-sdk-使用)
4. [手动流程](#4-手动流程)
5. [用户信息交换](#5-用户信息交换)
6. [请求/响应格式](#6-请求响应格式)
7. [错误代码]BAI(#7-错误代码)
8. [完整示例代码](#8-完整示例代码)

---

## 1. API 架构概述

Synology DSM SSO Server 基于 **OAuth 2.0 协议**，提供 JavaScript SDK 供第三方开发使用。

### 核心组件

| 组件 | 说明 |
|------|------|
| **SSO Server** | 安装在 DSM 上的单点登录服务 |
| **JavaScript SDK** | `synoSSO-1.0.0.js`，自动安装在 SSO Server 上 |
| **SDK 位置** | `http://DSM_IP_OR_HOSTNAME:5000/webman/sso/synoSSO-1.0.0.js` |
| **应用注册** | 需要在 DSM SSO Server 上注册 `app_id` 和 `redirect_uri` |

### 工作流程概览

```
┌─────────────┐     ┌──────────────┐     ┌─────────────┐
│  第三方应用  │ ──→ │  SSO Server  │ ──→ │   DSM 用户  │
│             │ ←── │              │ ←── │   数据库    │
└─────────────┘     └──────────────┘     └─────────────┘
      │                    │
      │  1. 初始化 SDK      │
      │  2. 请求登录        │
      │  3. 获取 token      │
      │  4. 交换用户信息    │
      └────────────────────┘
```

---



## 2. 认证机制

### OAuth 2.0 流程

1. **初始化 SDK** → 配置应用信息
2. **用户登录** → 弹出 SSO 登录窗口
3. **获取 Access Token** → 登录成功后返回
4. **交换用户信息** → 使用 token 获取用户 ID 和姓名

### 安全特性

- **CSRF 保护**：支持 `state` 参数
- **Token 验证**：所有用户信息请求需验证 access_token
- **重定向 URI 验证**：必须与注册的 URI 完全匹配
- **目录服务验证**：可选验证 LDAP/AD 域一致性

---

## 3. JavaScript SDK 使用

### 3.1 初始化 SDK

**必须在使用任何其他 API 之前调用**

```javascript
SYNOSSO.init({
    oauthserver_url: 'http://10.13.20.131:5000',  // DSM SSO Server 地址
    app_id: '153fcb35b01571b49cb0adca3a4bda40',  // 在 SSO Server 注册的应用 ID
    redirect_uri: 'http://10.13.20.130:5000',    // 注册的重定向 URI
    callback: authCallback,                       // 登录回调函数
    domain_name: 'MYDOMAIN.COM',                  // [可选] Windows AD 域名
    ldap_baseDN: 'dc=myldap,dc=com'               // [可选] LDAP baseDN
});
```

#### 参数说明

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `oauthserver_url` | string | ✅ | SSO Server 所在的 DSM URL |
| `app_id` | string | ✅ | 在 DSM SSO Server 注册的应用 ID |
| `redirect_uri` | string | ✅ | 注册的重定向 URI（可以是纯文本 HTML 文件） |
| `callback` | function | ✅ | 处理登录查询/响应的回调函数 |
| `domain_name` | string | ❌ | Windows AD 域名（用于目录服务验证） |
| `ldap_baseDN` | string | ❌ | LDAP baseDN（用于目录服务验证） |

> **注意**：如果提供了目录服务相关选项（domain_name 或 ldap_baseDN），SSO Server 会验证该目录服务是否与 SSO Server 所属的 DSM 一致。

### 3.2 用户登录

```javascript
SYNOSSO.login();
```

- **无参数**
- 调用后会弹出包含 SSO 对话框的登录窗口
- 用户登录成功后，会自动调用 `SYNOSSO.init` 中注册的回调函数

#### 登录回调响应

```javascript
function authCallback(response) {
    // 用户已登录
    if (response.status === 'login') {
        console.log('Access Token:', response.access_token);
        // 使用 access_token 交换用户信息
    }
    // 用户未登录
    else if (response.status === 'not_login') {
        console.log('User not logged in');
    }
    // 发生错误
    else {
        console.log('Error:', response.status);
    }
}
```

#### 响应格式

| 场景 | 响应对象 |
|------|----------|
| **用户已登录** | `{ status: 'login', access_token: 'ABCDE' }` |
| **用户未登录** | `{ status: 'not_login' }` |
| **发生错误** | `{ status: 'ERR_STRING' }` |

### 3.3 用户登出

```javascript
SYNOSSO.logout(function() {
    // 登出后执行的操作
    console.log('User logged out from SSO Server');
});
```

#### 注意事项

- 必须在调用 `SYNOSSO.logout` 之前调用 `SYNOSSO.init`
- 登出仅影响 SSO Server，不影响用户在其他应用的登录状态
- 回调函数无参数

---

## 4. 手动流程

如果不使用 JavaScript SDK，可以通过手动构造 URL 实现 SSO 登录。

### 4.1 构建授权 URL

```
http://[DSM_Oauth_Server:5000]/webman/sso/SSOOauth.cgi?
    app_id=a5a78d55b7d30dab1b3067d26bc49e49&
    scope=user_id&
    synossoJSSDK=false&
    redirect_uri=http://10.13.22.128:5000&
    state=fabc21cf  [可选]
```

#### 查询参数

| 参数 | 必填 | 说明 |
|------|------|------|
| `app_id` | ✅ | 在 DSM SSO Server 注册的应用 ID |
| `redirect_uri` | ✅ | 注册的重定向 URI |
| `synossoJSSDK` | ✅ | 固定为 `false`，表示使用手动流程 |
| `scope` | ✅ | SSO Server 仅提供 `user_id` 范围 |
| `state` | ❌ | 用于 CSRF 保护，会原样返回 |

### 4.2 重定向响应

用户登录成功后，会被重定向回 `redirect_uri`，并在 URL hash 中携带：

```
http://10.13.22.128:5000#access_token=58322f3eaaG7t69030edH2bcdee08brWc6250eba&state=fabc21cf
```

#### Hash 参数

| 参数 | 说明 |
|------|------|
| `access_token` | 用于交换用户信息的访问令牌 |
| `state` | 如果在步骤 1 中提供了 state，会返回完全相同的值 |

---

## 5. 用户信息交换

使用 access_token 获取用户信息。

### 5.1 API 端点

```
GET http://[DSM_Oauth_Server:5000]/webman/sso/SSOAccessToken.cgi
```

### 5.2 请求参数

| 参数 | 必填 | 说明 |
|------|------|------|
| `action` | ✅ | 固定为 `exchange` |
| `access_token` | ✅ | 从登录响应中获取的访问令牌 |
| `app_id` | ✅ | 应用 ID |

### 5.3 请求示例

#### cURL

```bash
curl "http://[DSM_Oauth_Server:5000]/webman/sso/SSOAccessToken.cgi?action=exchange&access_token=ABCDE&app_id=asfsffsdfsdf3e"
```

#### JavaScript (XMLHttpRequest)

```javascript
var xhr = new XMLHttpRequest();
xhr.open('GET', '/login_backend.php?accesstoken=' + response.access_token);
xhr.onload = function() {
    if (xhr.status === 200) {
        var data = JSON.parse(xhr.responseText);
        if (data.success && data.data) {
            console.log('User ID:', data.data.user_id);
            console.log('User Name:', data.data.user_name);
        }
    }
};
xhr.send();
```

#### PHP 后端示例

```php
<?php
$accesstoken = $_GET['accesstoken'];

function httpGet($url) {
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_HEADER, false);
    curl_setopt($ch, CURLOPT_SSL_VERIFYHOST, false); // 测试时忽略 CA 验证
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
    $output = curl_exec($ch);
    curl_close($ch);
    return $output;
}

$url_str = "https://sso.syno/webman/sso/SSOAccessToken.cgi?action=exchange&access_token=" . $accesstoken;
header('Content-Type: application/json');
echo httpGet($url_str);
?>
```

### 5.4 响应格式

#### 成功响应

```json
{
    "success": true,
    "data": {
        "user_id": 1024,
        "user_name": "john"
    }
}
```

#### 错误响应

```json
{
    "success": false,
    "error": "ERR_STRING"
}
```

---

## 6. 请求/响应格式

### 6.1 请求格式总结

| 操作 | 方法 | 端点 | 参数位置 |
|------|------|------|----------|
| 初始化 SDK | JS 调用 | N/A | JavaScript 对象 |
| 用户登录 | JS 调用 | N/A | 无参数 |
| 用户登出 | JS 调用 | N/A | 回调函数 |
| 手动授权 | HTTP GET | `/webman/sso/SSOOauth.cgi` | Query String |
| 交换 Token | HTTP GET | `/webman/sso/SSOAccessToken.cgi` | Query String |

### 6.2 响应格式总结

#### JavaScript SDK 回调

```javascript
// 登录成功
{ status: 'login', access_token: 'STRING' }

// 未登录
{ status: 'not_login' }

// 错误
{ status: 'ERR_STRING' }
```

#### Token 交换 API

```json
// 成功
{ "success": true, "data": { "user_id": NUMBER, "user_name": "STRING" } }

// 失败
{ "success": false, "error": "ERR_STRING" }
```

---

## 7. 错误代码

| 错误代码 | 说明 | 可能原因 |
|----------|------|----------|
| `server_error` | SSO 服务器错误 | 服务器内部问题 |
| `parameter_error` | SYNOSSO.init 参数错误 | 初始化参数格式不正确 |
| `invalid_app_id` | APP_ID 错误 | 应用 ID 未注册或已失效 |
| `invalid_redirect_uri` | 重定向 URI 错误 | URI 与注册的不匹配 |
| `invalid_directory_service` | 目录服务不一致 | SYNOSSO.init 与 DSM SSO Server 的目录服务不同 |
| `invalid_token` | 无效的 SSO 访问令牌 | Token 过期或被撤销 |
| `unknown_error` | 其他意外错误 | 未分类的错误 |

---

## 8. 完整示例代码

### 8.1 前端 HTML (frontend.html)

```html
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>SSO 测试应用</title>
</head>
<body>
    <h1>SSO 测试应用</h1>
    <h2>请通过 Synology SSO 登录</h2>
    <button id="login-button">SSO 登录</button>
    <button id="logout-button">SSO 登出</button>
    <h3 id="my-text"></h3>

    <!-- 引入 SSO SDK -->
    <script type="text/javascript" src="https://sso.server/webman/sso/synoSSO-1.0.0.js"></script>
    <script>
    document.addEventListener("DOMContentLoaded", function() {
        // 初始化 SDK
        SYNOSSO.init({
            oauthserver_url: 'https://sso.server/',
            app_id: '34744cd97de19fec4272cb99d13aca75',
            redirect_uri: 'https://10.17.188.213/',
            callback: authCallback
        });

        // 登录回调
        function authCallback(response) {
            if (response.status === 'not_login') {
                console.log('用户未登录');
            } 
            else if (response.status === 'login') {
                // 使用 access_token 交换用户信息
                var xhr = new XMLHttpRequest();
                xhr.open('GET', '/login_backend.php?accesstoken=' + response.access_token);
                xhr.onload = function() {
                    if (xhr.status === 200) {
                        var data = JSON.parse(xhr.responseText);
                        if (data && data.success && data.data) {
                            var message = '登录成功，用户名=' + data.data.user_name + 
                                         ', 用户 ID=' + data.data.user_id;
                            document.getElementById("my-text").innerHTML = message;
                        } else {
                            document.getElementById("my-text").innerHTML = '登录失败：' + xhr.responseText;
                        }
                    } else {
                        alert('请求失败，状态码：' + xhr.status);
                    }
                };
                xhr.onerror = function() {
                    alert('请求失败：网络错误');
                };
                xhr.send();
            } else {
                console.log('错误状态：', response.status);
            }
        }

        // 绑定登录按钮
        var login_button = document.getElementById("login-button");
        login_button.addEventListener('click', SYNOSSO.login);

        // 绑定登出按钮
        var logout_button = document.getElementById("logout-button");
        logout_button.addEventListener('click', function() {
            SYNOSSO.logout(function() {
                document.getElementById("my-text").innerHTML = '已登出';
                console.log('用户已从 SSO Server 登出');
            });
        });
    });
    </script>
</body>
</html>
```

### 8.2 后端 PHP (login_backend.php)

```php
<?php
/**
 * SSO Token 交换后端
 * 接收前端传来的 access_token，向 SSO Server 交换用户信息
 */

$accesstoken = $_GET['accesstoken'] ?? '';

if (empty($accesstoken)) {
    header('Content-Type: application/json');
    echo json_encode(['success' => false, 'error' => 'Missing access_token']);
    exit;
}

/**
 * HTTP GET 请求封装
 * @param string $url 请求 URL
 * @return string 响应内容
 */
function httpGet($url) {
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_HEADER, false);
    
    // 生产环境应启用 SSL 验证
    // curl_setopt($ch, CURLOPT_SSL_VERIFYHOST, 2);
    // curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, true);
    
    // 测试环境可禁用 SSL 验证
    curl_setopt($ch, CURLOPT_SSL_VERIFYHOST, false);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
    
    $output = curl_exec($ch);
    
    if (curl_errno($ch)) {
        $error = curl_error($ch);
        curl_close($ch);
        return json_encode(['success' => false, 'error' => $error]);
    }
    
    curl_close($ch);
    return $output;
}

// 构建 SSO Token 交换 URL
$sso_server = 'https://sso.syno'; // 替换为实际的 SSO Server 地址
$url_str = $sso_server . "/webman/sso/SSOAccessToken.cgi?action=exchange&access_token=" . urlencode($accesstoken);

header('Content-Type: application/json');
echo httpGet($url_str);
?>
```

---

## 📝 快速参考卡片

### 初始化 SDK（必填）
```javascript
SYNOSSO.init({ oauthserver_url, app_id, redirect_uri, callback });
```

### 登录
```javascript
SYNOSSO.login();
```

### 登出
```javascript
SYNOSSO.logout(callback);
```

### 交换用户信息
```bash
GET /webman/sso/SSOAccessToken.cgi?action=exchange&access_token=TOKEN&app_id=APP_ID
```

### 响应字段
- `user_id`: 用户 ID（数字）
- `user_name`: 用户名（字符串）

---

## 🔗 相关资源

- **官方文档**: Synology SSO API Guide
- **SDK 位置**: `http://DSM_IP:5000/webman/sso/synoSSO-1.0.0.js`
- **授权端点**: `/webman/sso/SSOOauth.cgi`
- **Token 交换端点**: `/webman/sso/SSOAccessToken.cgi`

---

*笔记生成时间：2026-03-12*  
*基于文档版本：2023 Synology Inc.*
