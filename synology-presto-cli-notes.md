# Synology Presto Client CLI 学习笔记

> 基于 Presto File Server 2.1.1 版本  
> 文档来源：CLI Guide for Synology Presto Desktop Client

---

## 📖 一、Presto Client CLI 简介和用途

### 什么是 Presto CLI？
Presto Desktop Client 支持命令行界面（CLI），允许用户通过命令行执行**高速、安全的数据传输**，并自动化数据传输工作流程。

### 主要用途
- 🚀 高速文件传输（上传/下载）
- 🔐 安全的加密传输
- 🤖 自动化传输工作流
- 📁 管理本地和远程文件/目录
- 👤 管理用户数据库和登录凭证

### 支持平台
- Windows
- macOS
- Linux

---

## 🛠️ 二、安装和配置方法

### 启动 CLI

#### Windows 系统
```bash
# 1. 打开命令提示符（Command Prompt）
# 2. 切换到 Presto 安装目录（默认路径）
cd %localappdata%\Presto\Presto.app\bin

# 3. 执行 CLI
presto-cli.exe
```

#### macOS / Linux 系统
```bash
# 1. 打开终端（Terminal）
# 2. 直接执行
presto-cli
```

### 路径格式注意事项
- ❌ **不支持**反斜杠 `\`
- ✅ **只能使用**正斜杠 `/` 作为路径分隔符
- 路径包含空格时，必须用**引号**包裹
  ```bash
  "/home/user/Spaced path here/"
  ```

---

## 📋 三、主要命令和语法

### 基础语法结构

#### 下载文件/目录（服务器 → 客户端）
```bash
presto-cli presto://user[:password]@host:source1 [source2...] destination
```

#### 上传文件/目录（客户端 → 服务器）
```bash
presto-cli source1 [source2...] presto://user[:password]@host:destination
```

### 语法参数说明

| 参数 | 说明 |
|------|------|
| `user` | 用户名（必填） |
| `password` | 密码（可选，留空会提示输入） |
| `host` | 服务器主机地址（必填） |
| `source` | 源文件/目录路径 |
| `destination` | 目标目录路径 |

### 文件管理命令

| 命令 | 语法 | 说明 |
|------|------|------|
| **浏览文件** | `presto-cli [presto://user@host:]path/` | 列出远程或本地文件夹内容 |
| **移动/重命名** | `presto-cli -m [presto://user@host:]frompath topath` | 移动或重命名文件/目录 |
| **复制** | `presto-cli -c [presto://user@host:]frompath topath` | 复制文件/目录 |
| **删除** | `presto-cli -x [presto://user@host:]path` | 删除文件/目录 |
| **创建目录** | `presto-cli -n [presto://user@host:]path` | 创建新目录 |

### 用户数据库管理

| 命令 | 语法 | 说明 |
|------|------|------|
| **添加凭证** | `presto-cli -A presto://user[:password]@host` | 添加登录凭证到数据库 |
| **删除凭证** | `presto-cli -E presto://user[:password]@host` | 从数据库删除凭证 |
| **加载凭证** | `presto-cli --load-db presto://...` | 从数据库加载凭证 |

---

## 💡 四、常用操作示例

### 1️⃣ 下载文件
```bash
# 下载单个文件
presto-cli presto://admin@presto.syno.me:share1/file1 /home/user/Downloads/

# 下载多个文件
presto-cli presto://admin@presto.syno.me:share1/file1 share1/file2 share2/folder /home/user/Downloads/

# 下载整个目录（路径含空格）
presto-cli "presto://admin@presto.syno.me:share_folder1/file/home/Angela/Spaced path here/" /home/user/Downloads/
```

### 2️⃣ 上传文件
```bash
# 上传文件到服务器
presto-cli /home/user/file1.txt presto://admin@presto.syno.me:share1/

# 上传多个文件
presto-cli /home/user/file1.txt /home/user/file2.txt presto://admin@presto.syno.me:share1/
```

### 3️⃣ 使用保存的凭证
```bash
# 从数据库加载凭证进行下载
presto-cli --load-db presto://admin@presto.syno.me:share_folder1/file /home/user/Downloads/

# 加载凭证并覆盖传输设置（仅当前会话有效）
presto-cli --load-db --download-max=10000 --compression presto://admin@presto.syno.me:share_folder1/file /home/user/Downloads/
```

### 4️⃣ 文件管理操作
```bash
# 列出远程目录内容
presto-cli presto://admin@presto.syno.me:share1/

# 列出本地目录内容
presto-cli /home/user/documents/

# 重命名文件
presto-cli -m presto://admin@presto.syno.me:share1/old.txt share1/new.txt

# 复制文件
presto-cli -c /home/user/local.txt presto://admin@presto.syno.me:share1/

# 删除文件
presto-cli -x presto://admin@presto.syno.me:share1/unwanted.txt

# 创建远程目录
presto-cli -n presto://admin@presto.syno.me:share1/new_folder/
```

### 5️⃣ 高级传输配置
```bash
# 设置并发数为 5，限制下载速度，启用加密和压缩
presto-cli --concurrent=5 --download-max=50000 --download-min=10000 --encryption --compression presto://admin@presto.syno.me:share1/folder /home/user/Downloads

# 自动重试 10 次
presto-cli --auto-retry=10 presto://admin@presto.syno.me:share1/folder /home/user/Downloads

# 跳过特定扩展名的文件
presto-cli --skip-suffix=jpg/png/doc presto://admin@presto.syno.me:share1/folder /home/user/Downloads

# 设置覆盖策略为"跳过"
presto-cli --overwrite=skip presto://admin@presto.syno.me:share1/folder /home/user/Downloads
```

---

## 🔐 五、认证和安全配置

### 认证方式

#### 1. 命令行直接输入密码
```bash
presto-cli presto://admin:mypassword@presto.syno.me:share1/file /home/user/Downloads/
```
⚠️ **注意**: 密码会显示在命令历史中，不安全

#### 2. 交互式输入密码（推荐）
```bash
# 不输入密码，系统会提示输入
presto-cli presto://admin@presto.syno.me:share1/file /home/user/Downloads/
```

#### 3. 使用用户数据库（最安全）
```bash
# 先添加凭证到数据库
presto-cli -A presto://admin@presto.syno.me

# 使用时加载数据库
presto-cli --load-db presto://admin@presto.syno.me:share1/file /home/user/Downloads/
```

### 安全选项

| 选项 | 说明 |
|------|------|
| `--encryption` | 启用传输加密（默认禁用） |
| `--compression` | 启用传输压缩（默认禁用） |
| `--allow-untrust` | 允许不受信任的 SSL 证书 |
| `-p, --port` | 自定义 Presto 使用端口（需要端口 N 和 N+1） |

### 安全最佳实践
1. ✅ 使用 `--load-db` 加载保存的凭证，避免在命令行暴露密码
2. ✅ 启用 `--encryption` 进行加密传输
3. ✅ 使用 `--allow-untrust` 时要谨慎，仅在内网环境使用
4. ✅ 定期使用 `-E` 删除不再需要的凭证

---

## 🔧 六、故障排查技巧

### 退出代码（Exit Values）对照表

| 代码 | 含义 | 解决方案 |
|------|------|----------|
| `0` | ✅ 成功 | - |
| `1` | 语法或使用错误 | 检查命令格式 |
| `2` | 登录失败 | 检查用户名/密码 |
| `3` | 无法在辅助端口建立 TCP/UDP 连接 | 检查防火墙设置 |
| `4` | 用户名/密码无效或权限不足 | 验证凭证和权限 |
| `5` | 客户端版本过旧 | 更新 Presto 客户端 |
| `6` | 服务器版本过旧 | 更新 Presto 服务器 |
| `7` | 端口错误导致连接失败 | 检查端口配置 |
| `8` | 连接到错误的服务 | 确认服务地址 |
| `9` | 需要一次性密码（OTP） | 启用双因素认证 |
| `10` | 无授权带宽 | 检查许可证 |
| `11` | SSL 证书不受信任 | 使用 `--allow-untrust` 或更新证书 |
| `20` | 命令失败 | 查看详细错误信息 |
| `21` | 源目录不存在 | 检查路径 |
| `22` | 无法访问目标目录 | 检查权限和路径 |
| `23` | 仅部分传输任务成功 | 检查失败的文件 |
| `24` | 所有传输任务失败 | 检查网络和连接 |
| `30` | 用户数据库操作失败 | 检查数据库权限 |
| 其他 | 意外错误 | 联系 Synology 技术支持 |

### 调试选项

#### 1. 详细模式（获取完整通知）
```bash
presto-cli -v presto://admin@presto.syno.me:share1/file /home/user/Downloads/
```

#### 2. 安静模式（仅显示错误）
```bash
presto-cli -q presto://admin@presto.syno.me:share1/file /home/user/Downloads/
```

#### 3. 显示传输进度
```bash
presto-cli --show-progress presto://admin@presto.syno.me:share1/file /home/user/Downloads/
```
⚠️ 注意：此选项会强制启用详细模式，并清除之前输入的命令和输出

#### 4. 干运行（不实际执行）
```bash
presto-cli --dry-run presto://admin@presto.syno.me:share1/file /home/user/Downloads/
```

#### 5. 记录活动日志
```bash
presto-cli --record-activities presto://admin@presto.syno.me:share1/file /home/user/Downloads/
```
日志可通过 GUI 客户端查看

### 常见问题排查流程

#### 问题 1: 连接失败
```bash
# 1. 检查网络连接
ping presto.syno.me

# 2. 检查端口（默认需要两个连续端口）
presto-cli -p 5566 presto://admin@presto.syno.me:share1/

# 3. 查看详细错误
presto-cli -v presto://admin@presto.syno.me:share1/
```

#### 问题 2: 认证失败
```bash
# 1. 尝试交互式输入密码
presto-cli presto://admin@presto.syno.me:share1/

# 2. 检查用户权限（需要管理员组）
# 3. 清除并重新添加凭证
presto-cli -E presto://admin@presto.syno.me
presto-cli -A presto://admin@presto.syno.me
```

#### 问题 3: 传输速度慢
```bash
# 1. 增加并发数（1-10）
presto-cli --concurrent=10 presto://admin@presto.syno.me:share1/

# 2. 检查带宽限制
presto-cli --download-max=0 --upload-max=0 presto://admin@presto.syno.me:share1/

# 3. 启用压缩（可能提高有效速度）
presto-cli --compression presto://admin@presto.syno.me:share1/
```

#### 问题 4: 部分文件传输失败
```bash
# 1. 启用详细模式查看具体失败原因
presto-cli -v presto://admin@presto.syno.me:share1/ /home/user/Downloads/

# 2. 设置自动重试
presto-cli --auto-retry=10 presto://admin@presto.syno.me:share1/ /home/user/Downloads/

# 3. 跳过问题文件（按扩展名）
presto-cli --skip-suffix=tmp/log presto://admin@presto.syno.me:share1/ /home/user/Downloads/
```

---

## 📚 七、附加选项速查表

| 选项 | 简写 | 说明 | 默认值 |
|------|------|------|--------|
| `--help` | `-h` | 显示帮助 | - |
| `--verbose` | `-v` | 详细模式 | 关闭 |
| `--quiet` | `-q` | 安静模式 | 关闭 |
| `--port` | `-p` | 自定义端口 | 默认端口 |
| `--load-db` | `-l` | 加载数据库凭证 | - |
| `--allow-untrust` | - | 允许不受信任的 SSL | 关闭 |
| `--dry-run` | - | 干运行（不实际执行） | 关闭 |
| `--record-activities` | - | 记录活动日志 | 关闭 |
| `--auto-retry` | - | 自动重试次数 | 0 |
| `--skip-suffix` | - | 跳过指定扩展名 | - |
| `--overwrite` | - | 覆盖策略 (always/newer/skip/rename) | always |
| `--concurrent` | - | 并发数 (1-10) | 3 |
| `--upload-max` | - | 最大上传速度 (KB/s) | 0 (无限制) |
| `--upload-min` | - | 最小上传速度 (KB/s) | 0 |
| `--download-max` | - | 最大下载速度 (KB/s) | 0 (无限制) |
| `--download-min` | - | 最小下载速度 (KB/s) | 0 |
| `--encryption` | - | 启用加密 | 关闭 |
| `--compression` | - | 启用压缩 | 关闭 |
| `--show-progress` | - | 显示进度 | 关闭 |

---

## 🎯 八、快速入门示例

### 场景 1: 首次使用
```bash
# 1. 添加凭证到数据库
presto-cli -A presto://admin@presto.syno.me

# 2. 下载文件（使用保存的凭证）
presto-cli --load-db presto://admin@presto.syno.me:share1/document.pdf /home/user/Downloads/
```

### 场景 2: 批量下载并限制速度
```bash
presto-cli --concurrent=5 --download-max=50000 --show-progress \
  presto://admin@presto.syno.me:share1/project/ /home/user/Downloads/
```

### 场景 3: 安全传输敏感文件
```bash
presto-cli --encryption --compression --load-db \
  presto://admin@presto.syno.me:share1/confidential/ /home/user/secure/
```

### 场景 4: 备份特定类型文件
```bash
# 只备份文档文件，跳过图片和临时文件
presto-cli --skip-suffix=jpg/png/gif/tmp/log \
  presto://admin@presto.syno.me:share1/documents/ /backup/documents/
```

---

## 📞 技术支持

如遇到无法解决的问题，可通过以下方式联系 Synology 技术支持：

- **知识库**: https://www.synology.com/knowledgebase
- **社区论坛**: https://forum.synology.com
- **技术支持表单**: https://www.synology.com/support/support_form
- **文档中心**: https://www.synology.com/documentation

---

*笔记整理时间：2026-03-12*  
*基于 Synology Presto Client CLI Guide (Presto File Server 2.1.1)*
