-- 创建 SSO 用户映射测试数据
-- 使用方法：mysql -u root -p his2026 < create-sso-mapping.sql

USE his2026;

-- 先查看已存在的用户
SELECT id, username, real_name, user_type FROM users LIMIT 5;

-- 插入测试映射（需要根据实际 SSO 用户 ID 调整）
-- 假设管理员用户 ID 为 1，SSO 用户 ID 需要通过 SSO 登录后获取
INSERT INTO sso_user_mapping 
    (sso_user_id, sso_user_name, his_user_id, his_username, real_name, role_id, user_type, is_active) 
VALUES 
    (1001, 'admin_sso', 1, 'admin', '系统管理员', 1, 'admin', TRUE)
ON DUPLICATE KEY UPDATE 
    sso_user_name = VALUES(sso_user_name),
    his_user_id = VALUES(his_user_id),
    his_username = VALUES(his_username),
    real_name = VALUES(real_name),
    role_id = VALUES(role_id),
    user_type = VALUES(user_type),
    is_active = VALUES(is_active);

-- 查看映射结果
SELECT * FROM sso_user_mapping;
