-- ============================================
-- 房屋管理系统优化 - 数据库迁移脚本
-- 创建资产表和房间状态历史表
-- ============================================

-- 1. 创建资产表
CREATE TABLE IF NOT EXISTS `assets` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `room_id` int(11) NOT NULL COMMENT '所属房间 ID',
  `asset_code` varchar(50) NOT NULL COMMENT '资产编码',
  `asset_name` varchar(100) NOT NULL COMMENT '资产名称',
  `category` varchar(50) NOT NULL COMMENT '分类：家具/电器/设备/其他',
  `specification` varchar(200) DEFAULT NULL COMMENT '规格型号',
  `purchase_date` date DEFAULT NULL COMMENT '购买日期',
  `value` decimal(10,2) DEFAULT 0.00 COMMENT '价值',
  `depreciation_years` int(11) DEFAULT 5 COMMENT '折旧年限',
  `status` varchar(50) DEFAULT 'normal' COMMENT '状态：normal/damaged/maintaining/scrap',
  `responsible_person_id` int(11) DEFAULT NULL COMMENT '责任人 ID',
  `location_description` varchar(200) DEFAULT NULL COMMENT '位置描述',
  `last_maintenance_date` date DEFAULT NULL COMMENT '最后维护日期',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_asset_code` (`asset_code`),
  KEY `idx_room_id` (`room_id`),
  KEY `idx_category` (`category`),
  KEY `idx_status` (`status`),
  CONSTRAINT `fk_assets_room` FOREIGN KEY (`room_id`) REFERENCES `rooms` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `fk_assets_user` FOREIGN KEY (`responsible_person_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='资产表';

-- 2. 创建房间状态历史表
CREATE TABLE IF NOT EXISTS `room_status_history` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `room_id` int(11) NOT NULL COMMENT '房间 ID',
  `old_status` varchar(50) NOT NULL COMMENT '原状态',
  `new_status` varchar(50) NOT NULL COMMENT '新状态',
  `change_reason` varchar(200) DEFAULT NULL COMMENT '变更原因',
  `changed_by` int(11) NOT NULL COMMENT '操作人 ID',
  `changed_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '变更时间',
  `related_id` int(11) DEFAULT NULL COMMENT '关联业务 ID',
  `related_type` varchar(50) DEFAULT NULL COMMENT '关联业务类型：allocation/repair/maintenance',
  PRIMARY KEY (`id`),
  KEY `idx_room_id` (`room_id`),
  KEY `idx_changed_at` (`changed_at`),
  KEY `idx_changed_by` (`changed_by`),
  CONSTRAINT `fk_room_status_room` FOREIGN KEY (`room_id`) REFERENCES `rooms` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_room_status_user` FOREIGN KEY (`changed_by`) REFERENCES `users` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='房间状态历史表';

-- 3. 更新 rooms 表
ALTER TABLE `rooms` 
ADD COLUMN `last_inspection_date` date DEFAULT NULL COMMENT '最后检查日期' AFTER `status`,
ADD COLUMN `inspection_cycle` int(11) DEFAULT 180 COMMENT '检查周期 (天)' AFTER `last_inspection_date`,
ADD COLUMN `remark` text COMMENT '房间备注' AFTER `inspection_cycle`;

-- 4. 初始化房间状态历史（将现有房间状态记录到历史表）
INSERT INTO `room_status_history` (`room_id`, `old_status`, `new_status`, `change_reason`, `changed_by`, `changed_at`)
SELECT 
  r.id,
  'unknown',
  r.status,
  '系统初始化',
  1,
  r.created_at
FROM `rooms` r
WHERE r.status IS NOT NULL;

-- 5. 验证
SELECT '资产表创建完成' AS status, COUNT(*) AS count FROM `assets`
UNION ALL
SELECT '房间状态历史表创建完成', COUNT(*) FROM `room_status_history`
UNION ALL
SELECT 'rooms 表更新完成', COUNT(*) FROM `rooms`;
