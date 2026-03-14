-- Migration: 004_create_user_level_logs
-- Description: 创建用户等级变更日志表
-- Date: 2026-03-14

CREATE TABLE IF NOT EXISTS user_level_logs (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  user_id INT NOT NULL COMMENT '用户 ID',
  old_role_id INT COMMENT '原角色 ID',
  new_role_id INT NOT NULL COMMENT '新角色 ID',
  changed_by INT NOT NULL COMMENT '操作人 ID',
  reason VARCHAR(255) COMMENT '变更原因',
  changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '变更时间',
  
  INDEX idx_user_id (user_id),
  INDEX idx_changed_by (changed_by),
  INDEX idx_changed_at (changed_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户等级变更日志表';

-- 验证表结构
DESCRIBE user_level_logs;
