/**
 * Script xóa dữ liệu cũ để seed lại dữ liệu mới
 * Chạy: node resetDb.js
 */
const mysql = require('mysql2/promise');
require('dotenv').config();

async function resetDatabase() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'hrm_pro',
    charset: 'utf8mb4'
  });

  console.log('🗑️  Đang xóa dữ liệu cũ...');

  // Tắt foreign key check để xóa theo thứ tự bất kỳ
  await connection.query('SET FOREIGN_KEY_CHECKS = 0');

  await connection.query('TRUNCATE TABLE payroll');
  console.log('  ✅ Đã xóa bảng payroll');

  await connection.query('TRUNCATE TABLE leave_requests');
  console.log('  ✅ Đã xóa bảng leave_requests');

  await connection.query('TRUNCATE TABLE attendance');
  console.log('  ✅ Đã xóa bảng attendance');

  await connection.query('TRUNCATE TABLE candidates');
  console.log('  ✅ Đã xóa bảng candidates');

  await connection.query('TRUNCATE TABLE employees');
  console.log('  ✅ Đã xóa bảng employees');

  // Bật lại foreign key check
  await connection.query('SET FOREIGN_KEY_CHECKS = 1');

  await connection.end();
  console.log('\n✨ Xóa xong! Hãy chạy lại: node index.js\n');
}

resetDatabase().catch(err => {
  console.error('❌ Lỗi:', err.message);
  process.exit(1);
});
