-- 添加 SSO 用户映射表
-- 运行此脚本创建 sso_user_mapping 表

USE his2026;

CREATE TABLE IF NOT EXISTS sso_user_mapping (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    sso_user_id INT NOT NULL UNIQUE COMMENT 'SSO 用户 ID',
    sso_user_name VARCHAR(255) NOT NULL COMMENT 'SSO 用户名',
    his_user_id INT NOT NULL COMMENT 'HIS2026 用户 ID',
    his_username VARCHAR(100) NOT NULL COMMENT 'HIS2026 用户名',
    real_name VARCHAR(100) COMMENT '真实姓名',
    email VARCHAR(100) COMMENT '邮箱',
    department_id INT COMMENT '部门 ID',
    role_id INT COMMENT '角色 ID',
    user_type ENUM('faculty', 'student', 'staff', 'admin') COMMENT '用户类型',
    is_active BOOLEAN DEFAULT TRUE COMMENT '是否启用',
    last_sync_at TIMESTAMP NULL COMMENT '最后同步时间',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_sso_user_id (sso_user_id),
    INDEX idx_his_user_id (his_user_id),
    INDEX idx_his_username (his_username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='SSO 用户映射表';

-- 插入一个测试管理员映射（根据实际情况修改）
-- INSERT INTO sso_user_mapping 
--     (sso_user_id, sso_user_name, his_user_id, his_username, real_name, role_id, user_type) 
-- VALUES 
--     (1001, 'admin', 1, 'admin', '系统管理员', 1, 'admin');
