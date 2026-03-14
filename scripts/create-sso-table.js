const mysql = require('mysql2/promise');

async function main() {
  const connection = await mysql.createConnection({
    host: '192.168.1.141',
    port: 3306,
    user: 'zhanglj',
    password: '19781206aB*#',
    database: 'his2026',
  });

  console.log('Connected to MySQL');

  // Create sso_user_mapping table
  await connection.execute(`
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
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='SSO 用户映射表'
  `);
  console.log('Table sso_user_mapping created');

  // Check existing users
  const [users] = await connection.execute('SELECT id, username, real_name, user_type FROM users LIMIT 5');
  console.log('Existing users:', users);

  // Insert test mapping (assuming user id 1 exists)
  try {
    await connection.execute(`
      INSERT INTO sso_user_mapping 
        (sso_user_id, sso_user_name, his_user_id, his_username, real_name, role_id, user_type) 
      VALUES (1001, 'admin', 1, 'admin', '系统管理员', 1, 'admin')
    `);
    console.log('Test mapping inserted');
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') {
      console.log('Mapping already exists, skipping insert');
    } else {
      console.error('Insert error:', e.message);
    }
  }

  // Show all mappings
  const [mappings] = await connection.execute('SELECT * FROM sso_user_mapping');
  console.log('All mappings:', mappings);

  await connection.end();
  console.log('Done');
}

main().catch(console.error);
