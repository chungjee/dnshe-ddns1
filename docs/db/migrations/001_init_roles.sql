-- Migration: 001_init_roles
-- Description: 初始化 4 个用户等级角色
-- Date: 2026-03-14

-- 清空现有 roles 表数据（谨慎操作！）
DELETE FROM roles;

-- 插入 4 个等级角色
-- 注意：角色 ID 固定为 1,2,3,4，后续业务逻辑依赖这些 ID
INSERT INTO roles (id, code, name, description, permissions, created_at, updated_at) VALUES
(1, 'guest', '游客', '未登录访问者', '[]', NOW(), NOW()),
(2, 'user', '普通用户', '已登录 SSO 用户', '["view:public"]', NOW(), NOW()),
(3, 'editor', '编辑', '可编辑内容', '["view:public", "edit:content"]', NOW(), NOW()),
(4, 'admin', '管理员', '完全权限', '["*"]', NOW(), NOW());

-- 重置自增计数器（确保新插入的用户角色 ID 从 5 开始）
ALTER TABLE roles AUTO_INCREMENT = 5;

-- 验证插入结果
SELECT id, code, name, description FROM roles ORDER BY id;
