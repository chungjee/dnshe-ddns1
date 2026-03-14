-- ============================================
-- 管理员后台系统数据库迁移脚本
-- 阶段 1-4 完整迁移
-- ============================================

-- 1. 用户角色关联表
CREATE TABLE IF NOT EXISTS `user_roles` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `role_id` int(11) NOT NULL,
  `assigned_by` int(11) DEFAULT NULL,
  `assigned_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_role` (`user_id`, `role_id`),
  KEY `idx_role_id` (`role_id`),
  KEY `idx_assigned_by` (`assigned_by`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户角色关联表';

-- 2. 权限表
CREATE TABLE IF NOT EXISTS `permissions` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `code` varchar(100) NOT NULL,
  `name` varchar(100) NOT NULL,
  `type` enum('menu','button','api','data') NOT NULL DEFAULT 'menu',
  `parent_id` int(11) DEFAULT NULL,
  `path` varchar(255) DEFAULT NULL,
  `icon` varchar(50) DEFAULT NULL,
  `sort_order` int(11) DEFAULT 0,
  `is_hidden` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_code` (`code`),
  KEY `idx_parent_id` (`parent_id`),
  KEY `idx_type` (`type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='权限表';

-- 3. 角色权限关联表
CREATE TABLE IF NOT EXISTS `role_permissions` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `role_id` int(11) NOT NULL,
  `permission_id` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_role_permission` (`role_id`, `permission_id`),
  KEY `idx_permission_id` (`permission_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='角色权限关联表';

-- 4. 管理员配置表
CREATE TABLE IF NOT EXISTS `admin_users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `is_super_admin` tinyint(1) NOT NULL DEFAULT 0,
  `data_scope` enum('all','campus','building','self') NOT NULL DEFAULT 'self',
  `campus_ids` json DEFAULT NULL,
  `building_ids` json DEFAULT NULL,
  `last_login_at` timestamp NULL DEFAULT NULL,
  `last_login_ip` varchar(50) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_id` (`user_id`),
  KEY `idx_data_scope` (`data_scope`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='管理员配置表';

-- 5. 登录日志表
CREATE TABLE IF NOT EXISTS `login_logs` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `username` varchar(100) NOT NULL,
  `ip_address` varchar(50) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `login_status` enum('success','failed','locked') NOT NULL,
  `failure_reason` varchar(255) DEFAULT NULL,
  `login_time` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_login_status` (`login_status`),
  KEY `idx_login_time` (`login_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='登录日志表';

-- 6. 数据变更日志表
CREATE TABLE IF NOT EXISTS `data_change_logs` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `table_name` varchar(100) NOT NULL,
  `record_id` int(11) NOT NULL,
  `action` enum('INSERT','UPDATE','DELETE') NOT NULL,
  `old_value` json DEFAULT NULL,
  `new_value` json DEFAULT NULL,
  `changed_by` int(11) DEFAULT NULL,
  `changed_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_table_record` (`table_name`, `record_id`),
  KEY `idx_action` (`action`),
  KEY `idx_changed_by` (`changed_by`),
  KEY `idx_changed_at` (`changed_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='数据变更日志表';

-- 7. 系统配置表
CREATE TABLE IF NOT EXISTS `system_settings` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `setting_key` varchar(100) NOT NULL,
  `setting_value` text,
  `setting_type` enum('string','number','boolean','json') NOT NULL DEFAULT 'string',
  `description` varchar(255) DEFAULT NULL,
  `updated_by` int(11) DEFAULT NULL,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_setting_key` (`setting_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='系统配置表';

-- 8. 定时任务表
CREATE TABLE IF NOT EXISTS `scheduled_tasks` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `task_name` varchar(100) NOT NULL,
  `task_type` varchar(50) NOT NULL,
  `cron_expression` varchar(50) DEFAULT NULL,
  `task_params` json DEFAULT NULL,
  `status` enum('active','paused','stopped') NOT NULL DEFAULT 'active',
  `last_run_at` timestamp NULL DEFAULT NULL,
  `next_run_at` timestamp NULL DEFAULT NULL,
  `last_result` text,
  `error_message` text,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_status` (`status`),
  KEY `idx_next_run` (`next_run_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='定时任务表';

-- 9. 初始化基础权限数据
INSERT INTO `permissions` (`code`, `name`, `type`, `parent_id`, `path`, `icon`, `sort_order`, `is_hidden`) VALUES
-- 系统管理菜单
('admin', '管理员后台', 'menu', NULL, '/admin', 'SettingOutlined', 100, 0),
('admin:dashboard', '仪表盘', 'menu', 1, '/admin/dashboard', 'DashboardOutlined', 1, 0),
('admin:users', '用户管理', 'menu', 1, '/admin/users', 'UserOutlined', 2, 0),
('admin:roles', '角色管理', 'menu', 1, '/admin/roles', 'TeamOutlined', 3, 0),
('admin:permissions', '权限管理', 'menu', 1, '/admin/permissions', 'SafetyOutlined', 4, 0),
('admin:allocations', '分配监管', 'menu', 1, '/admin/allocations', 'SwapOutlined', 5, 0),
('admin:contracts', '合同监管', 'menu', 1, '/admin/contracts', 'FileTextOutlined', 6, 0),
('admin:work-orders', '工单监管', 'menu', 1, '/admin/work-orders', 'ToolOutlined', 7, 0),
('admin:logs', '日志审计', 'menu', 1, '/admin/logs', 'HistoryOutlined', 8, 0),
('admin:security', '安全风控', 'menu', 1, '/admin/security', 'SecurityScanOutlined', 9, 0),
('admin:settings', '系统配置', 'menu', 1, '/admin/settings', 'SettingOutlined', 10, 0),
('admin:tasks', '定时任务', 'menu', 1, '/admin/tasks', 'ClockCircleOutlined', 11, 0),
('admin:monitoring', '系统监控', 'menu', 1, '/admin/monitoring', 'MonitorOutlined', 12, 0),

-- 用户管理权限
('admin:user:list', '查看用户列表', 'api', 3, NULL, NULL, 1, 0),
('admin:user:create', '创建用户', 'api', 3, NULL, NULL, 2, 0),
('admin:user:update', '编辑用户', 'api', 3, NULL, NULL, 3, 0),
('admin:user:delete', '删除用户', 'api', 3, NULL, NULL, 4, 0),
('admin:user:reset-password', '重置密码', 'api', 3, NULL, NULL, 5, 0),
('admin:user:import', '批量导入', 'api', 3, NULL, NULL, 6, 0),
('admin:user:export', '导出用户', 'api', 3, NULL, NULL, 7, 0),
('admin:user:toggle-status', '启用/禁用账号', 'api', 3, NULL, NULL, 8, 0),

-- 角色管理权限
('admin:role:list', '查看角色列表', 'api', 4, NULL, NULL, 1, 0),
('admin:role:create', '创建角色', 'api', 4, NULL, NULL, 2, 0),
('admin:role:update', '编辑角色', 'api', 4, NULL, NULL, 3, 0),
('admin:role:delete', '删除角色', 'api', 4, NULL, NULL, 4, 0),
('admin:role:assign-permissions', '分配权限', 'api', 4, NULL, NULL, 5, 0),
('admin:role:assign-users', '分配用户', 'api', 4, NULL, NULL, 6, 0),

-- 分配监管权限
('admin:allocation:list', '查看分配列表', 'api', 6, NULL, NULL, 1, 0),
('admin:allocation:review', '审核分配', 'api', 6, NULL, NULL, 2, 0),
('admin:allocation:reclaim', '强制收回', 'api', 6, NULL, NULL, 3, 0),

-- 合同监管权限
('admin:contract:list', '查看合同列表', 'api', 7, NULL, NULL, 1, 0),
('admin:contract:review', '审核合同', 'api', 7, NULL, NULL, 2, 0),
('admin:contract:renew', '合同续签', 'api', 7, NULL, NULL, 3, 0),
('admin:contract:terminate', '合同终止', 'api', 7, NULL, NULL, 4, 0),

-- 工单监管权限
('admin:work-order:list', '查看工单列表', 'api', 8, NULL, NULL, 1, 0),
('admin:work-order:dispatch', '调度工单', 'api', 8, NULL, NULL, 2, 0),
('admin:work-order:review', '审核工单', 'api', 8, NULL, NULL, 3, 0),

-- 日志审计权限
('admin:log:operation', '查看操作日志', 'api', 9, NULL, NULL, 1, 0),
('admin:log:login', '查看登录日志', 'api', 9, NULL, NULL, 2, 0),
('admin:log:export', '导出日志', 'api', 9, NULL, NULL, 3, 0),

-- 系统配置权限
('admin:setting:view', '查看系统配置', 'api', 11, NULL, NULL, 1, 0),
('admin:setting:update', '修改系统配置', 'api', 11, NULL, NULL, 2, 0),

-- 定时任务权限
('admin:task:list', '查看任务列表', 'api', 12, NULL, NULL, 1, 0),
('admin:task:create', '创建任务', 'api', 12, NULL, NULL, 2, 0),
('admin:task:update', '编辑任务', 'api', 12, NULL, NULL, 3, 0),
('admin:task:toggle', '启停任务', 'api', 12, NULL, NULL, 4, 0),
('admin:task:run', '手动执行', 'api', 12, NULL, NULL, 5, 0);

-- 10. 初始化系统配置
INSERT INTO `system_settings` (`setting_key`, `setting_value`, `setting_type`, `description`) VALUES
('system.name', '房屋管理系统', 'string', '系统名称'),
('system.logo', '/logo.png', 'string', '系统 Logo 路径'),
('system.session_timeout', '7200', 'number', '会话超时时间（秒）'),
('password.min_length', '6', 'number', '密码最小长度'),
('password.require_uppercase', 'false', 'boolean', '是否要求大写字母'),
('password.require_number', 'false', 'boolean', '是否要求数字'),
('password.validity_days', '0', 'number', '密码有效期（天，0 为永久）'),
('login.max_failures', '5', 'number', '最大登录失败次数'),
('login.lockout_minutes', '30', 'number', '锁定时间（分钟）'),
('allocation.max_duration_months', '24', 'number', '分配最长期限（月）'),
('contract.expire_remind_days', '60,30,7', 'string', '合同到期提醒天数'),
('mail.enabled', 'false', 'boolean', '邮件通知开关'),
('mail.host', '', 'string', '邮件服务器地址'),
('mail.port', '587', 'number', '邮件服务器端口');

-- 11. 初始化定时任务
INSERT INTO `scheduled_tasks` (`task_name`, `task_type`, `cron_expression`, `task_params`, `status`, `next_run_at`) VALUES
('合同到期提醒', 'contract_expire_reminder', '0 9 * * *', '{"remindDays": [60, 30, 7]}', 'active', NOW()),
('分配到期检查', 'allocation_expire_check', '0 10 * * *', '{}', 'active', NOW()),
('数据备份', 'data_backup', '0 2 * * 0', '{"backupDir": "/data/backups"}', 'active', NOW()),
('日志清理', 'log_cleanup', '0 3 * * 0', '{"retainDays": 180}', 'active', NOW()),
('统计数据生成', 'statistics_generate', '0 1 * * *', '{}', 'active', NOW());

-- ============================================
-- 迁移完成提示
-- ============================================
SELECT '管理员后台系统数据库迁移完成！' AS message;
