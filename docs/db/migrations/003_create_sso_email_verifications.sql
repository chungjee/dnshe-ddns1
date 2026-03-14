-- Migration: 003_create_sso_email_verifications
-- Description: 创建 SSO 邮箱验证码表
-- Date: 2026-03-14

CREATE TABLE IF NOT EXISTS sso_email_verifications (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  email VARCHAR(255) NOT NULL COMMENT '邮箱地址',
  code VARCHAR(6) NOT NULL COMMENT '6 位数字验证码',
  expires_at TIMESTAMP NOT NULL COMMENT '过期时间',
  is_verified TINYINT(1) DEFAULT 0 COMMENT '是否已验证（0=未验证，1=已验证）',
  attempt_count INT DEFAULT 0 COMMENT '验证尝试次数',
  verified_at TIMESTAMP NULL COMMENT '验证成功时间',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  
  INDEX idx_email (email),
  INDEX idx_code (code),
  INDEX idx_expires (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='SSO 邮箱验证码表';

-- 清理过期数据的存储过程（可选手动调用）
DELIMITER $$
CREATE PROCEDURE IF NOT EXISTS cleanup_expired_email_verifications()
BEGIN
  DELETE FROM sso_email_verifications 
  WHERE expires_at < NOW() OR (is_verified = 1 AND verified_at < DATE_SUB(NOW(), INTERVAL 1 DAY));
END$$
DELIMITER ;

-- 验证表结构
DESCRIBE sso_email_verifications;
