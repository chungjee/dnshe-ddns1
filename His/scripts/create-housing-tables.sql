-- 教职工住房表
CREATE TABLE IF NOT EXISTS `staff_housing` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `room_id` int(11) NOT NULL,
  `employee_id` int(11) NOT NULL,
  `housing_type` varchar(50) NOT NULL COMMENT '住房类型：transit-周转房，welfare-福利房',
  `rent_standard` decimal(10,2) DEFAULT NULL COMMENT '租金标准 (元/月)',
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `status` varchar(50) NOT NULL DEFAULT 'active' COMMENT '状态：active-生效中，expired-已过期，terminated-已终止',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_room_id` (`room_id`),
  KEY `idx_employee_id` (`employee_id`),
  KEY `idx_housing_type` (`housing_type`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='教职工住房分配表';

-- 宿舍表
CREATE TABLE IF NOT EXISTS `dormitory` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `room_id` int(11) NOT NULL,
  `bed_count` int(11) NOT NULL COMMENT '床位数量',
  `occupied_beds` int(11) NOT NULL DEFAULT 0 COMMENT '已占用床位',
  `gender_limit` varchar(50) DEFAULT NULL COMMENT '性别限制：male-男，female-女，mixed-混合',
  `grade_limit` varchar(100) DEFAULT NULL COMMENT '年级限制',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_room_id` (`room_id`),
  KEY `idx_gender_limit` (`gender_limit`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='宿舍表';

-- 商业用房表
CREATE TABLE IF NOT EXISTS `commercial` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `room_id` int(11) NOT NULL,
  `tenant_id` int(11) DEFAULT NULL COMMENT '租户 ID',
  `business_type` varchar(100) NOT NULL COMMENT '经营类型',
  `lease_term` int(11) NOT NULL COMMENT '租期 (月)',
  `monthly_rent` decimal(10,2) NOT NULL COMMENT '月租金 (元)',
  `status` varchar(50) NOT NULL DEFAULT 'available' COMMENT '状态：active-生效中，expired-已过期，terminated-已终止，available-可租',
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_room_id` (`room_id`),
  KEY `idx_tenant_id` (`tenant_id`),
  KEY `idx_business_type` (`business_type`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商业用房表';
