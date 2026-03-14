-- Migration: 002_create_sso_temp_tokens
-- Description: 创建 SSO 临时 Token 表（用于绑定/注册流程）
-- Date: 2026-03-14

CREATE TABLE IF NOT EXISTS sso_temp_tokens (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  token VARCHAR(64) UNIQUE NOT NULL COMMENT '临时 token（64 位随机字符串）',
  sso_user_id INT NOT NULL COMMENT 'SSO 用户 ID',
  sso_user_name VARCHAR(100) NOT NULL COMMENT 'SSO 用户名',
  expires_at TIMESTAMP NOT NULL COMMENT '过期时间',
  is_used TINYINT(1) DEFAULT 0 COMMENT '是否已使用（0=未使用，1=已使用）',
  used_at TIMESTAMP NULL COMMENT '使用时间',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  
  INDEX idx_token (token),
  INDEX idx_expires (expires_at),
  INDEX idx_sso_user (sso_user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='SSO 临时 Token 表';

-- 清理过期数据的存储过程（可选手动调用）
DELIMITER $$
CREATE PROCEDURE IF NOT EXISTS cleanup_expired_temp_tokens()
BEGIN
  DELETE FROM sso_temp_tokens 
  WHERE expires_at < NOW() OR (is_used = 1 AND used_at < DATE_SUB(NOW(), INTERVAL 1 DAY));
END$$
DELIMITER ;

-- 验证表结构
DESCRIBE sso_temp_tokens;
