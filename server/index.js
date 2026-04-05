const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { initDatabase } = require('./initDb');

// Import routes
const employeesRouter = require('./routes/employees');
const attendanceRouter = require('./routes/attendance');
const leaveRouter = require('./routes/leave');
const payrollRouter = require('./routes/payroll');
const candidatesRouter = require('./routes/candidates');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  const timestamp = new Date().toLocaleTimeString('vi-VN');
  console.log(`[${timestamp}] ${req.method} ${req.url}`);
  next();
});

// API Routes
app.use('/api/employees', employeesRouter);
app.use('/api/attendance', attendanceRouter);
app.use('/api/leave', leaveRouter);
app.use('/api/payroll', payrollRouter);
app.use('/api/candidates', candidatesRouter);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'HRM Pro Server đang hoạt động',
    timestamp: new Date().toISOString()
  });
});

// 404 handler
app.use('/api/*', (req, res) => {
  res.status(404).json({ error: 'API endpoint không tồn tại' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Server Error:', err);
  res.status(500).json({ error: 'Lỗi server nội bộ' });
});

// Start server
async function startServer() {
  try {
    // Initialize database (create tables + seed data)
    await initDatabase();

    app.listen(PORT, () => {
      console.log(`\n🚀 HRM Pro Server đang chạy tại: http://localhost:${PORT}`);
      console.log(`📋 API Endpoints:`);
      console.log(`   GET    /api/health          - Kiểm tra server`);
      console.log(`   GET    /api/employees        - Danh sách nhân viên`);
      console.log(`   POST   /api/employees        - Thêm nhân viên`);
      console.log(`   PUT    /api/employees/:id     - Cập nhật nhân viên`);
      console.log(`   DELETE /api/employees/:id     - Xóa nhân viên`);
      console.log(`   GET    /api/attendance        - Danh sách chấm công`);
      console.log(`   POST   /api/attendance/checkin - Check-in`);
      console.log(`   PUT    /api/attendance/checkout/:id - Check-out`);
      console.log(`   GET    /api/leave             - Đơn nghỉ phép`);
      console.log(`   POST   /api/leave             - Tạo đơn nghỉ`);
      console.log(`   PUT    /api/leave/:id/status   - Duyệt/từ chối`);
      console.log(`   GET    /api/payroll            - Bảng lương`);
      console.log(`   PUT    /api/payroll/:id/status  - Cập nhật trạng thái`);
      console.log(`   GET    /api/candidates         - Ứng viên`);
      console.log(`   POST   /api/candidates         - Thêm ứng viên`);
      console.log(`   PUT    /api/candidates/:id      - Cập nhật ứng viên`);
      console.log(`   DELETE /api/candidates/:id      - Xóa ứng viên`);
      console.log(`\n✨ Sẵn sàng nhận requests!\n`);
    });
  } catch (error) {
    console.error('❌ Không thể khởi động server:', error.message);
    console.error('\n💡 Hãy kiểm tra:');
    console.error('   1. MySQL đã được cài đặt và đang chạy');
    console.error('   2. Thông tin kết nối trong file .env chính xác');
    console.error('   3. User MySQL có quyền tạo database\n');
    process.exit(1);
  }
}

startServer();
