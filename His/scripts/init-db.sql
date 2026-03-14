-- 高校房屋管理信息系统 - 数据库初始化脚本
-- MySQL 8.0+

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ============================================
-- 基础数据表
-- ============================================

-- 校区表
CREATE TABLE IF NOT EXISTS campuses (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT '校区 ID',
    name VARCHAR(100) NOT NULL COMMENT '校区名称',
    code VARCHAR(50) UNIQUE NOT NULL COMMENT '校区编码',
    address VARCHAR(255) COMMENT '地址',
    latitude DECIMAL(10, 8) COMMENT '纬度',
    longitude DECIMAL(11, 8) COMMENT '经度',
    map_image VARCHAR(255) COMMENT '校区地图图片路径',
    status TINYINT DEFAULT 1 COMMENT '状态 1-启用 0-禁用',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='校区表';

-- 楼栋表
CREATE TABLE IF NOT EXISTS buildings (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT '楼栋 ID',
    campus_id INT NOT NULL COMMENT '校区 ID',
    name VARCHAR(100) NOT NULL COMMENT '楼栋名称',
    code VARCHAR(50) NOT NULL COMMENT '楼栋编码',
    building_type ENUM('dormitory', 'office', 'commercial', 'mixed') NOT NULL COMMENT '楼栋类型',
    total_floors INT DEFAULT 0 COMMENT '总楼层数',
    total_rooms INT DEFAULT 0 COMMENT '总房间数',
    area DECIMAL(10, 2) DEFAULT 0 COMMENT '建筑面积 (平方米)',
    year_built YEAR COMMENT '建成年份',
    floor_plan_id INT COMMENT '平面图 ID',
    status TINYINT DEFAULT 1 COMMENT '状态 1-启用 0-禁用',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_campus_id (campus_id),
    CONSTRAINT fk_building_campus FOREIGN KEY (campus_id) REFERENCES campuses(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='楼栋表';

-- 楼层表
CREATE TABLE IF NOT EXISTS floors (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT '楼层 ID',
    building_id INT NOT NULL COMMENT '楼栋 ID',
    floor_number INT NOT NULL COMMENT '楼层号',
    area DECIMAL(10, 2) DEFAULT 0 COMMENT '建筑面积 (平方米)',
    room_count INT DEFAULT 0 COMMENT '房间数量',
    floor_plan_image VARCHAR(255) COMMENT '楼层平面图图片路径',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_building_floor (building_id, floor_number),
    CONSTRAINT fk_floor_building FOREIGN KEY (building_id) REFERENCES buildings(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='楼层表';

-- 房间表
CREATE TABLE IF NOT EXISTS rooms (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT '房间 ID',
    campus_id INT NOT NULL COMMENT '校区 ID',
    building_id INT NOT NULL COMMENT '楼栋 ID',
    floor_id INT NOT NULL COMMENT '楼层 ID',
    room_number VARCHAR(50) NOT NULL COMMENT '房间号',
    room_name VARCHAR(100) COMMENT '房间名称',
    room_type ENUM('single', 'double', 'suite', 'office', 'shop', 'other') DEFAULT 'other' COMMENT '房间类型',
    usage_type ENUM('staff_housing', 'dormitory', 'office', 'commercial') NOT NULL COMMENT '使用类型',
    area DECIMAL(10, 2) DEFAULT 0 COMMENT '面积 (平方米)',
    bed_count INT DEFAULT 0 COMMENT '床位数（宿舍用）',
    status ENUM('available', 'occupied', 'maintenance', 'reserved') DEFAULT 'available' COMMENT '状态',
    current_occupant_id INT COMMENT '当前入住人 ID',
    floor_plan_x DECIMAL(10, 2) COMMENT '平面图 X 坐标',
    floor_plan_y DECIMAL(10, 2) COMMENT '平面图 Y 坐标',
    floor_plan_width DECIMAL(10, 2) COMMENT '平面图宽度',
    floor_plan_height DECIMAL(10, 2) COMMENT '平面图高度',
    notes TEXT COMMENT '备注',
    deleted_at TIMESTAMP NULL COMMENT '删除时间',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_campus_id (campus_id),
    INDEX idx_building_id (building_id),
    INDEX idx_floor_id (floor_id),
    INDEX idx_status (status),
    INDEX idx_usage_type (usage_type),
    CONSTRAINT fk_room_campus FOREIGN KEY (campus_id) REFERENCES campuses(id),
    CONSTRAINT fk_room_building FOREIGN KEY (building_id) REFERENCES buildings(id),
    CONSTRAINT fk_room_floor FOREIGN KEY (floor_id) REFERENCES floors(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='房间表';

-- ============================================
-- 用户与权限表
-- ============================================

-- 用户表
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT '用户 ID',
    username VARCHAR(50) UNIQUE NOT NULL COMMENT '用户名',
    password_hash VARCHAR(255) NOT NULL COMMENT '密码哈希',
    real_name VARCHAR(100) NOT NULL COMMENT '真实姓名',
    email VARCHAR(100) COMMENT '邮箱',
    phone VARCHAR(20) COMMENT '手机号',
    department_id INT COMMENT '部门 ID',
    department_name VARCHAR(100) COMMENT '部门名称',
    user_type ENUM('faculty', 'student', 'staff', 'admin') NOT NULL COMMENT '用户类型',
    student_id VARCHAR(50) COMMENT '学号（学生）',
    employee_id VARCHAR(50) COMMENT '工号（教职工）',
    gender ENUM('male', 'female', 'other') COMMENT '性别',
    id_card VARCHAR(18) COMMENT '身份证号',
    status TINYINT DEFAULT 1 COMMENT '状态 1-正常 0-禁用',
    last_login_at TIMESTAMP NULL COMMENT '最后登录时间',
    last_login_ip VARCHAR(50) COMMENT '最后登录 IP',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_username (username),
    INDEX idx_user_type (user_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- 角色表
CREATE TABLE IF NOT EXISTS roles (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT '角色 ID',
    name VARCHAR(50) NOT NULL COMMENT '角色名称',
    code VARCHAR(50) UNIQUE NOT NULL COMMENT '角色编码',
    description VARCHAR(255) COMMENT '角色描述',
    permissions JSON COMMENT '权限列表',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='角色表';

-- 用户角色关联表
CREATE TABLE IF NOT EXISTS user_roles (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    user_id INT NOT NULL COMMENT '用户 ID',
    role_id INT NOT NULL COMMENT '角色 ID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_user_role (user_id, role_id),
    CONSTRAINT fk_user_role_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_user_role_role FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户角色关联表';

-- SSO 用户映射表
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

-- 操作日志表
CREATE TABLE IF NOT EXISTS operation_logs (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT '日志 ID',
    user_id INT COMMENT '用户 ID',
    action VARCHAR(100) NOT NULL COMMENT '操作动作',
    resource_type VARCHAR(50) COMMENT '资源类型',
    resource_id INT COMMENT '资源 ID',
    old_value JSON COMMENT '旧值',
    new_value JSON COMMENT '新值',
    ip_address VARCHAR(50) COMMENT 'IP 地址',
    user_agent VARCHAR(255) COMMENT '用户代理',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_id (user_id),
    INDEX idx_action (action),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='操作日志表';

-- ============================================
-- 房屋分类业务表
-- ============================================

-- 教职工住房表
CREATE TABLE IF NOT EXISTS staff_housing (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    room_id INT NOT NULL COMMENT '房间 ID',
    employee_id INT NOT NULL COMMENT '教职工 ID',
    employee_no VARCHAR(50) COMMENT '工号',
    employee_name VARCHAR(100) COMMENT '姓名',
    housing_type ENUM('transit', 'welfare') NOT NULL COMMENT '住房类型 周转房/福利房',
    rent_standard DECIMAL(10, 2) DEFAULT 0 COMMENT '租金标准（元/月）',
    start_date DATE NOT NULL COMMENT '入住日期',
    end_date DATE COMMENT '预计搬离日期',
    actual_end_date DATE COMMENT '实际搬离日期',
    status ENUM('active', 'pending', 'completed', 'terminated') DEFAULT 'active' COMMENT '状态',
    notes TEXT COMMENT '备注',
    deleted_at TIMESTAMP NULL COMMENT '删除时间',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_room_id (room_id),
    INDEX idx_employee_id (employee_id),
    CONSTRAINT fk_staff_housing_room FOREIGN KEY (room_id) REFERENCES rooms(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='教职工住房表';

-- 学生宿舍表
CREATE TABLE IF NOT EXISTS dormitory (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    room_id INT NOT NULL COMMENT '房间 ID',
    bed_count INT DEFAULT 0 COMMENT '床位总数',
    occupied_beds INT DEFAULT 0 COMMENT '已占用床位数',
    gender_limit ENUM('male', 'female', 'none') DEFAULT 'none' COMMENT '性别限制',
    department_id INT COMMENT '所属部门/院系 ID',
    department_name VARCHAR(100) COMMENT '所属院系名称',
    grade_limit VARCHAR(50) COMMENT '年级限制',
    dormitory_leader_id INT COMMENT '寝室长 ID',
    status ENUM('available', 'full', 'maintenance') DEFAULT 'available' COMMENT '状态',
    deleted_at TIMESTAMP NULL COMMENT '删除时间',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_room_id (room_id),
    CONSTRAINT fk_dormitory_room FOREIGN KEY (room_id) REFERENCES rooms(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='学生宿舍表';

-- 宿舍床位表
CREATE TABLE IF NOT EXISTS dormitory_beds (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    dormitory_id INT NOT NULL COMMENT '宿舍 ID',
    bed_number VARCHAR(20) NOT NULL COMMENT '床位号',
    student_id INT COMMENT '学生 ID',
    student_name VARCHAR(100) COMMENT '学生姓名',
    student_no VARCHAR(50) COMMENT '学号',
    status ENUM('available', 'occupied', 'maintenance') DEFAULT 'available' COMMENT '状态',
    check_in_date DATE COMMENT '入住日期',
    check_out_date DATE COMMENT '搬离日期',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_dormitory_id (dormitory_id),
    CONSTRAINT fk_bed_dormitory FOREIGN KEY (dormitory_id) REFERENCES dormitory(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='宿舍床位表';

-- 办公用房表
CREATE TABLE IF NOT EXISTS offices (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    room_id INT NOT NULL COMMENT '房间 ID',
    department_id INT COMMENT '使用部门 ID',
    department_name VARCHAR(100) COMMENT '使用部门名称',
    usage_purpose VARCHAR(255) COMMENT '用途',
    area_verified DECIMAL(10, 2) COMMENT '核定面积',
    person_count INT DEFAULT 0 COMMENT '使用人数',
    status ENUM('available', 'occupied', 'maintenance') DEFAULT 'available' COMMENT '状态',
    deleted_at TIMESTAMP NULL COMMENT '删除时间',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_room_id (room_id),
    CONSTRAINT fk_office_room FOREIGN KEY (room_id) REFERENCES rooms(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='办公用房表';

-- 商业用房表
CREATE TABLE IF NOT EXISTS commercial (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    room_id INT NOT NULL COMMENT '房间 ID',
    contract_id INT COMMENT '合同 ID',
    tenant_name VARCHAR(100) COMMENT '承租方名称',
    tenant_contact VARCHAR(50) COMMENT '联系人',
    tenant_phone VARCHAR(20) COMMENT '联系电话',
    rent_amount DECIMAL(12, 2) DEFAULT 0 COMMENT '租金金额',
    rent_frequency ENUM('monthly', 'quarterly', 'yearly') DEFAULT 'monthly' COMMENT '租金支付周期',
    deposit_amount DECIMAL(12, 2) DEFAULT 0 COMMENT '押金金额',
    start_date DATE COMMENT '起租日期',
    end_date DATE COMMENT '到期日期',
    status ENUM('available', 'rented', 'maintenance') DEFAULT 'available' COMMENT '状态',
    deleted_at TIMESTAMP NULL COMMENT '删除时间',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_room_id (room_id),
    CONSTRAINT fk_commercial_room FOREIGN KEY (room_id) REFERENCES rooms(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商业用房表';

-- ============================================
-- 业务管理表
-- ============================================

-- 申请表
CREATE TABLE IF NOT EXISTS applications (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    applicant_id INT NOT NULL COMMENT '申请人 ID',
    applicant_name VARCHAR(100) NOT NULL COMMENT '申请人姓名',
    applicant_type ENUM('faculty', 'student') NOT NULL COMMENT '申请人类型',
    applicant_phone VARCHAR(20) COMMENT '联系电话',
    applicant_department VARCHAR(100) COMMENT '申请人部门/院系',
    room_type_wanted ENUM('staff_housing', 'dormitory', 'office', 'commercial') NOT NULL COMMENT '申请房屋类型',
    reason TEXT COMMENT '申请理由',
    requirements VARCHAR(255) COMMENT '需求说明',
    status ENUM('pending', 'approved', 'rejected', 'cancelled') DEFAULT 'pending' COMMENT '状态',
    applied_room_id INT COMMENT '申请房间 ID',
    applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '申请时间',
    reviewed_by INT COMMENT '审批人 ID',
    reviewed_name VARCHAR(100) COMMENT '审批人姓名',
    reviewed_at TIMESTAMP NULL COMMENT '审批时间',
    review_comment TEXT COMMENT '审批意见',
    deleted_at TIMESTAMP NULL COMMENT '删除时间',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_applicant_id (applicant_id),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='申请表';

-- 分配记录表
CREATE TABLE IF NOT EXISTS allocations (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    room_id INT NOT NULL COMMENT '房间 ID',
    occupant_id INT NOT NULL COMMENT '入住人 ID',
    occupant_name VARCHAR(100) NOT NULL COMMENT '入住人姓名',
    occupant_type ENUM('faculty', 'student', 'department', 'tenant') NOT NULL COMMENT '入住人类型',
    allocation_type ENUM('assign', 'transfer', 'temporary') NOT NULL COMMENT '分配类型',
    start_date DATE NOT NULL COMMENT '入住日期',
    end_date DATE COMMENT '预计搬离日期',
    actual_end_date DATE COMMENT '实际搬离日期',
    status ENUM('active', 'completed', 'terminated') DEFAULT 'active' COMMENT '状态',
    notes TEXT COMMENT '备注',
    created_by INT COMMENT '创建人 ID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_room_id (room_id),
    INDEX idx_occupant_id (occupant_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='分配记录表';

-- 合同表
CREATE TABLE IF NOT EXISTS contracts (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    contract_no VARCHAR(50) UNIQUE NOT NULL COMMENT '合同编号',
    room_id INT NOT NULL COMMENT '房间 ID',
    tenant_name VARCHAR(100) NOT NULL COMMENT '承租方姓名',
    tenant_id_card VARCHAR(18) COMMENT '身份证号',
    tenant_phone VARCHAR(20) COMMENT '联系电话',
    tenant_address VARCHAR(255) COMMENT '地址',
    rent_amount DECIMAL(12, 2) NOT NULL COMMENT '租金金额',
    rent_frequency ENUM('monthly', 'quarterly', 'yearly') NOT NULL DEFAULT 'monthly' COMMENT '租金支付周期',
    deposit_amount DECIMAL(12, 2) DEFAULT 0 COMMENT '押金金额',
    payment_method VARCHAR(50) COMMENT '支付方式',
    start_date DATE NOT NULL COMMENT '合同开始日期',
    end_date DATE NOT NULL COMMENT '合同结束日期',
    status ENUM('draft', 'active', 'expiring', 'expired', 'terminated', 'renewed') DEFAULT 'draft' COMMENT '状态',
    signed_date DATE COMMENT '签约日期',
    contract_file VARCHAR(255) COMMENT '合同文件路径',
    reminder_sent TINYINT DEFAULT 0 COMMENT '到期提醒已发送',
    notes TEXT COMMENT '备注',
    deleted_at TIMESTAMP NULL COMMENT '删除时间',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_room_id (room_id),
    INDEX idx_status (status),
    INDEX idx_end_date (end_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='合同表';

-- 合同收款记录表
CREATE TABLE IF NOT EXISTS contract_payments (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    contract_id INT NOT NULL COMMENT '合同 ID',
    payment_type ENUM('rent', 'deposit', 'penalty', 'other') NOT NULL COMMENT '收款类型',
    amount DECIMAL(12, 2) NOT NULL COMMENT '金额',
    due_date DATE NOT NULL COMMENT '应收日期',
    payment_date DATE COMMENT '实收日期',
    payment_method VARCHAR(50) COMMENT '支付方式',
    status ENUM('pending', 'paid', 'overdue', 'waived') DEFAULT 'pending' COMMENT '状态',
    notes TEXT COMMENT '备注',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_contract_id (contract_id),
    INDEX idx_status (status),
    CONSTRAINT fk_payment_contract FOREIGN KEY (contract_id) REFERENCES contracts(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='合同收款记录表';

-- 报修工单表
CREATE TABLE IF NOT EXISTS repair_orders (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    order_no VARCHAR(50) UNIQUE NOT NULL COMMENT '工单编号',
    room_id INT NOT NULL COMMENT '房间 ID',
    room_number VARCHAR(50) COMMENT '房间号',
    reporter_id INT NOT NULL COMMENT '报修人 ID',
    reporter_name VARCHAR(100) NOT NULL COMMENT '报修人姓名',
    reporter_phone VARCHAR(20) COMMENT '报修人电话',
    title VARCHAR(200) NOT NULL COMMENT '报修标题',
    description TEXT COMMENT '问题描述',
    images JSON COMMENT '图片路径数组',
    status ENUM('pending', 'accepted', 'processing', 'completed', 'closed', 'cancelled') DEFAULT 'pending' COMMENT '状态',
    priority ENUM('low', 'medium', 'high', 'urgent') DEFAULT 'medium' COMMENT '优先级',
    assigned_to INT COMMENT '处理人 ID',
    assigned_name VARCHAR(100) COMMENT '处理人姓名',
    assigned_at TIMESTAMP NULL COMMENT '派单时间',
    accepted_at TIMESTAMP NULL COMMENT '接单时间',
    completed_at TIMESTAMP NULL COMMENT '完成时间',
    closed_at TIMESTAMP NULL COMMENT '关闭时间',
    solution TEXT COMMENT '处理方案',
    satisfaction_rating TINYINT COMMENT '满意度评分 1-5',
    satisfaction_comment TEXT COMMENT '满意度评价',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_room_id (room_id),
    INDEX idx_reporter_id (reporter_id),
    INDEX idx_status (status),
    INDEX idx_assigned_to (assigned_to)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='报修工单表';

-- ============================================
-- 可视化相关表
-- ============================================

-- 平面图表
CREATE TABLE IF NOT EXISTS floor_plans (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    scope_type ENUM('campus', 'building', 'floor') NOT NULL COMMENT '范围类型',
    scope_id INT NOT NULL COMMENT '范围 ID',
    plan_name VARCHAR(100) COMMENT '平面图名称',
    plan_type ENUM('dxf', 'svg', 'image') NOT NULL COMMENT '平面图类型',
    file_path VARCHAR(255) NOT NULL COMMENT '文件路径',
    thumbnail_path VARCHAR(255) COMMENT '缩略图路径',
    scale DECIMAL(10, 4) DEFAULT 1 COMMENT '比例尺',
    offset_x DECIMAL(10, 2) DEFAULT 0 COMMENT 'X 偏移',
    offset_y DECIMAL(10, 2) DEFAULT 0 COMMENT 'Y 偏移',
    view_mode ENUM('svg', 'map', 'both') DEFAULT 'svg' COMMENT '查看模式',
    metadata JSON COMMENT '元数据',
    created_by INT COMMENT '创建人 ID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_scope (scope_type, scope_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='平面图表';

-- 平面图元素表
CREATE TABLE IF NOT EXISTS plan_elements (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    floor_plan_id INT NOT NULL COMMENT '平面图 ID',
    element_type ENUM('wall', 'door', 'window', 'room', 'furniture', 'annotation', 'other') NOT NULL COMMENT '元素类型',
    layer_name VARCHAR(100) COMMENT '图层名称',
    coordinates JSON NOT NULL COMMENT '坐标数据',
    properties JSON COMMENT '属性数据',
    source ENUM('dxf', 'manual') DEFAULT 'manual' COMMENT '来源',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_floor_plan_id (floor_plan_id),
    INDEX idx_element_type (element_type),
    CONSTRAINT fk_element_plan FOREIGN KEY (floor_plan_id) REFERENCES floor_plans(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='平面图元素表';

-- 房间区域标注表
CREATE TABLE IF NOT EXISTS plan_regions (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    floor_plan_id INT NOT NULL COMMENT '平面图 ID',
    room_id INT COMMENT '关联房间 ID',
    region_type ENUM('polygon', 'rect', 'circle') NOT NULL COMMENT '区域类型',
    coordinates JSON NOT NULL COMMENT '区域坐标',
    label VARCHAR(100) COMMENT '标注文字',
    color VARCHAR(20) COMMENT '填充颜色',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_floor_plan_id (floor_plan_id),
    CONSTRAINT fk_region_plan FOREIGN KEY (floor_plan_id) REFERENCES floor_plans(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='房间区域标注表';

-- DXF 解析任务表
CREATE TABLE IF NOT EXISTS dxf_parse_jobs (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    file_upload_id INT NOT NULL COMMENT '上传文件 ID',
    target_scope_type ENUM('campus', 'building', 'floor') NOT NULL COMMENT '目标范围类型',
    target_scope_id INT NOT NULL COMMENT '目标范围 ID',
    status ENUM('pending', 'processing', 'completed', 'failed') DEFAULT 'pending' COMMENT '状态',
    parsed_elements_count INT DEFAULT 0 COMMENT '解析元素数量',
    error_message TEXT COMMENT '错误信息',
    progress INT DEFAULT 0 COMMENT '进度百分比',
    created_by INT COMMENT '创建人 ID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP NULL,
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='DXF 解析任务表';

-- ============================================
-- 系统数据表
-- ============================================

-- 文件上传记录表
CREATE TABLE IF NOT EXISTS file_uploads (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    original_name VARCHAR(255) NOT NULL COMMENT '原始文件名',
    stored_name VARCHAR(255) NOT NULL COMMENT '存储文件名',
    file_path VARCHAR(500) NOT NULL COMMENT '文件路径',
    file_size BIGINT NOT NULL COMMENT '文件大小 (字节)',
    mime_type VARCHAR(100) COMMENT 'MIME 类型',
    module VARCHAR(50) COMMENT '所属模块',
    uploaded_by INT COMMENT '上传人 ID',
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_module (module),
    INDEX idx_uploaded_at (uploaded_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='文件上传记录表';

-- 系统配置表
CREATE TABLE IF NOT EXISTS system_config (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    config_key VARCHAR(100) UNIQUE NOT NULL COMMENT '配置键',
    config_value TEXT COMMENT '配置值',
    config_type ENUM('string', 'number', 'boolean', 'json') DEFAULT 'string' COMMENT '配置类型',
    description VARCHAR(255) COMMENT '配置说明',
    updated_by INT COMMENT '更新人 ID',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='系统配置表';

-- 系统字典表
CREATE TABLE IF NOT EXISTS system_dict (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    dict_type VARCHAR(50) NOT NULL COMMENT '字典类型',
    dict_key VARCHAR(50) NOT NULL COMMENT '字典键',
    dict_value VARCHAR(255) NOT NULL COMMENT '字典值',
    sort_order INT DEFAULT 0 COMMENT '排序',
    status TINYINT DEFAULT 1 COMMENT '状态',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_dict_type_key (dict_type, dict_key),
    INDEX idx_dict_type (dict_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='系统字典表';

-- ============================================
-- 初始化数据
-- ============================================

-- 初始化校区
INSERT INTO campuses (name, code, address) VALUES
('主校区', 'MAIN', 'XX 省 XX 市 XX 路 1 号'),
('东校区', 'EAST', 'XX 省 XX 市 XX 路 2 号'),
('西校区', 'WEST', 'XX 省 XX 市 XX 路 3 号');

-- 初始化角色
INSERT INTO roles (name, code, description, permissions) VALUES
('系统管理员', 'admin', '系统管理员，拥有所有权限', '["*"]'),
('房产管理员', 'housing_manager', '房产管理部门人员', '["rooms:*", "buildings:*", "campuses:*", "allocations:*", "contracts:*", "applications:review", "reports:view"]'),
('教职工', 'faculty', '学校教职工', '["rooms:view", "applications:own", "repairs:*"]'),
('学生', 'student', '在校学生', '["dormitory:view", "applications:own", "repairs:*"]'),
('部门领导', 'dept_leader', '部门/院系领导', '["rooms:view", "applications:review", "offices:view"]'),
('后勤人员', 'maintenance', '后勤维修人员', '["repairs:view", "repairs:process"]');

-- 初始化默认管理员账号 (密码需要后端哈希处理)
INSERT INTO users (username, password_hash, real_name, user_type, status) VALUES
('admin', '$2b$10$placeholder', '系统管理员', 'admin', 1);

-- 分配管理员角色
INSERT INTO user_roles (user_id, role_id) VALUES (1, 1);

-- 初始化系统配置
INSERT INTO system_config (config_key, config_value, config_type, description) VALUES
('system.name', '高校房屋管理信息系统', 'string', '系统名称'),
('system.version', '1.0.0', 'string', '系统版本'),
('upload.max_size', '10485760', 'number', '上传文件最大大小 (字节)'),
('upload.allowed_types', '["image/jpeg", "image/png", "image/gif", "application/pdf", "application/dxf"]', 'json', '允许的上传文件类型');

-- 初始化字典数据
INSERT INTO system_dict (dict_type, dict_key, dict_value, sort_order) VALUES
('room_type', 'single', '单人间', 1),
('room_type', 'double', '双人间', 2),
('room_type', 'suite', '套间', 3),
('room_type', 'office', '办公室', 4),
('room_type', 'shop', '商铺', 5),
('housing_type', 'transit', '周转房', 1),
('housing_type', 'welfare', '福利房', 2),
('priority', 'low', '低', 1),
('priority', 'medium', '中', 2),
('priority', 'high', '高', 3),
('priority', 'urgent', '紧急', 4);

SET FOREIGN_KEY_CHECKS = 1;
