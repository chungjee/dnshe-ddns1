import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { config } from 'dotenv';

config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function initDatabase() {
  const connection = await mysql.createConnection({
    host: process.env.MYSQL_HOST || '192.168.1.141',
    port: parseInt(process.env.MYSQL_PORT || '3306'),
    user: process.env.MYSQL_USER || 'zhanglj',
    password: process.env.MYSQL_PASSWORD || '19781206aB*#',
    database: process.env.MYSQL_DATABASE || 'his2026',
  });

  try {
    console.log('✅ 数据库连接成功');

    // 读取 SQL 文件
    const sqlPath = path.join(__dirname, '../scripts/init-db.sql');
    const sql = fs.readFileSync(sqlPath, 'utf-8');

    console.log('📄 读取初始化 SQL 文件');

    // 执行 SQL（需要分割语句）
    const statements = sql
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0 && !s.startsWith('--'));

    console.log(`📝 共 ${statements.length} 条 SQL 语句`);

    let executed = 0;
    let errors = 0;

    for (const statement of statements) {
      try {
        await connection.query(statement);
        executed++;
        if (executed % 10 === 0) {
          console.log(`已执行 ${executed}/${statements.length} 条语句`);
        }
      } catch (err: any) {
        errors++;
        console.warn(`⚠️  语句执行失败：${err.message.substring(0, 100)}`);
      }
    }

    console.log(`\n✅ 初始化完成！`);
    console.log(`   成功：${executed} 条`);
    console.log(`   失败：${errors} 条`);

    // 验证表创建
    const [tables]: any = await connection.query('SHOW TABLES');
    console.log(`\n📊 当前数据库表：`);
    console.log(tables.map((t: any) => Object.values(t)[0]).join(', '));

  } catch (err: any) {
    console.error('❌ 初始化失败:', err.message);
  } finally {
    await connection.end();
  }
}

initDatabase();
