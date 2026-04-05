const mysql = require('mysql2/promise');
require('dotenv').config();

async function initDatabase() {
  // First connect without database to create it
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    charset: 'utf8mb4'
  });

  const dbName = process.env.DB_NAME || 'hrm_pro';

  console.log('🔧 Đang khởi tạo database...');

  // Create database
  await connection.query(
    `CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
  );
  console.log(`✅ Database "${dbName}" đã sẵn sàng`);

  // Use the database
  await connection.query(`USE \`${dbName}\``);

  // Create employees table
  await connection.query(`
    CREATE TABLE IF NOT EXISTS employees (
      id VARCHAR(20) PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(100) NOT NULL UNIQUE,
      role VARCHAR(100) NOT NULL,
      department VARCHAR(100) NOT NULL,
      status ENUM('Active', 'Inactive', 'On Leave') DEFAULT 'Active',
      join_date DATE NOT NULL,
      salary DECIMAL(15, 0) NOT NULL DEFAULT 0,
      avatar VARCHAR(255),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  console.log('✅ Bảng employees đã tạo');

  // Create attendance table
  await connection.query(`
    CREATE TABLE IF NOT EXISTS attendance (
      id VARCHAR(20) PRIMARY KEY,
      employee_id VARCHAR(20) NOT NULL,
      date DATE NOT NULL,
      check_in VARCHAR(10),
      check_out VARCHAR(10),
      status ENUM('Present', 'Absent', 'Late') DEFAULT 'Present',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  console.log('✅ Bảng attendance đã tạo');

  // Create leave_requests table
  await connection.query(`
    CREATE TABLE IF NOT EXISTS leave_requests (
      id VARCHAR(20) PRIMARY KEY,
      employee_id VARCHAR(20) NOT NULL,
      type ENUM('Annual', 'Sick', 'Unpaid') NOT NULL,
      start_date DATE NOT NULL,
      end_date DATE NOT NULL,
      status ENUM('Pending', 'Approved', 'Rejected') DEFAULT 'Pending',
      reason TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  console.log('✅ Bảng leave_requests đã tạo');

  // Create payroll table
  await connection.query(`
    CREATE TABLE IF NOT EXISTS payroll (
      id VARCHAR(20) PRIMARY KEY,
      employee_id VARCHAR(20) NOT NULL,
      month VARCHAR(20) NOT NULL,
      amount DECIMAL(15, 0) NOT NULL DEFAULT 0,
      status ENUM('Paid', 'Pending') DEFAULT 'Pending',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  console.log('✅ Bảng payroll đã tạo');

  // Create candidates table
  await connection.query(`
    CREATE TABLE IF NOT EXISTS candidates (
      id VARCHAR(20) PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(100) NOT NULL,
      position VARCHAR(100) NOT NULL,
      status ENUM('Applied', 'Interviewing', 'Offered', 'Rejected') DEFAULT 'Applied',
      applied_date DATE NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  console.log('✅ Bảng candidates đã tạo');

  // Seed sample data
  await seedData(connection);

  await connection.end();
  console.log('\n🎉 Khởi tạo database hoàn tất!');
}

async function seedData(connection) {
  console.log('\n📦 Đang thêm dữ liệu mẫu...');

  // Check if data already exists
  const [existing] = await connection.query('SELECT COUNT(*) as count FROM employees');
  if (existing[0].count > 0) {
    console.log('ℹ️  Dữ liệu đã tồn tại, bỏ qua seed.');
    return;
  }

  // Seed employees (10 nhân viên)
  await connection.query(`
    INSERT INTO employees (id, name, email, role, department, status, join_date, salary, avatar) VALUES
    ('EMP001', 'Nguyễn Văn An', 'vanan@company.com', 'Software Engineer', 'IT', 'Active', '2023-01-15', 25000000, 'https://i.pravatar.cc/100?img=1'),
    ('EMP002', 'Trần Thị Bích', 'thibich@company.com', 'HR Manager', 'Human Resources', 'Active', '2022-05-20', 32000000, 'https://i.pravatar.cc/100?img=2'),
    ('EMP003', 'Lê Văn Cường', 'vancuong@company.com', 'UI/UX Designer', 'Design', 'On Leave', '2023-03-10', 22000000, 'https://i.pravatar.cc/100?img=3'),
    ('EMP004', 'Phạm Thị Dung', 'thidung@company.com', 'Marketing Lead', 'Marketing', 'Active', '2021-11-01', 28000000, 'https://i.pravatar.cc/100?img=4'),
    ('EMP005', 'Hoàng Văn Em', 'vanem@company.com', 'Backend Developer', 'IT', 'Active', '2022-08-15', 27000000, 'https://i.pravatar.cc/100?img=5'),
    ('EMP006', 'Vũ Thị Phương', 'thiphuong@company.com', 'Accountant', 'Finance', 'Active', '2021-06-01', 24000000, 'https://i.pravatar.cc/100?img=6'),
    ('EMP007', 'Đặng Văn Giang', 'vangiang@company.com', 'DevOps Engineer', 'IT', 'Active', '2023-07-20', 30000000, 'https://i.pravatar.cc/100?img=7'),
    ('EMP008', 'Ngô Thị Hoa', 'thihoa@company.com', 'Sales Executive', 'Sales', 'Active', '2022-03-10', 20000000, 'https://i.pravatar.cc/100?img=8'),
    ('EMP009', 'Bùi Văn Inh', 'vaninh@company.com', 'Product Manager', 'IT', 'Inactive', '2020-09-01', 35000000, 'https://i.pravatar.cc/100?img=9'),
    ('EMP010', 'Đinh Thị Kim', 'thikim@company.com', 'QA Engineer', 'IT', 'Active', '2023-11-05', 23000000, 'https://i.pravatar.cc/100?img=10')
  `);
  console.log('  ✅ Đã thêm 10 nhân viên');

  // Seed attendance (nhiều ngày, nhiều nhân viên)
  await connection.query(`
    INSERT INTO attendance (id, employee_id, date, check_in, check_out, status) VALUES
    ('ATT001', 'EMP001', '2025-03-24', '08:05', '17:30', 'Present'),
    ('ATT002', 'EMP002', '2025-03-24', '08:00', '17:00', 'Present'),
    ('ATT003', 'EMP004', '2025-03-24', '09:20', '18:00', 'Late'),
    ('ATT004', 'EMP005', '2025-03-24', '08:10', '17:45', 'Present'),
    ('ATT005', 'EMP006', '2025-03-24', '08:30', '17:30', 'Present'),
    ('ATT006', 'EMP001', '2025-03-25', '08:02', '17:00', 'Present'),
    ('ATT007', 'EMP002', '2025-03-25', NULL, NULL, 'Absent'),
    ('ATT008', 'EMP004', '2025-03-25', '08:50', '18:00', 'Late'),
    ('ATT009', 'EMP007', '2025-03-25', '08:00', '17:30', 'Present'),
    ('ATT010', 'EMP008', '2025-03-25', '08:15', '17:00', 'Present'),
    ('ATT011', 'EMP001', '2025-03-26', '08:00', '17:30', 'Present'),
    ('ATT012', 'EMP005', '2025-03-26', '09:05', '18:00', 'Late'),
    ('ATT013', 'EMP010', '2025-03-26', '08:00', '17:00', 'Present'),
    ('ATT014', 'EMP006', '2025-03-26', '08:25', '17:30', 'Present'),
    ('ATT015', 'EMP008', '2025-03-26', NULL, NULL, 'Absent')
  `);
  console.log('  ✅ Đã thêm 15 bản ghi chấm công');

  // Seed leave requests (đa dạng trạng thái)
  await connection.query(`
    INSERT INTO leave_requests (id, employee_id, type, start_date, end_date, status, reason) VALUES
    ('LR001', 'EMP003', 'Annual', '2025-03-25', '2025-03-30', 'Approved', 'Nghỉ gia đình'),
    ('LR002', 'EMP001', 'Sick', '2025-04-05', '2025-04-06', 'Pending', 'Khám bệnh định kỳ'),
    ('LR003', 'EMP005', 'Annual', '2025-04-10', '2025-04-14', 'Pending', 'Du lịch nghỉ dưỡng'),
    ('LR004', 'EMP008', 'Sick', '2025-03-20', '2025-03-21', 'Approved', 'Bị cúm'),
    ('LR005', 'EMP002', 'Unpaid', '2025-04-20', '2025-04-25', 'Rejected', 'Việc cá nhân'),
    ('LR006', 'EMP010', 'Annual', '2025-05-01', '2025-05-05', 'Pending', 'Nghỉ lễ kéo dài'),
    ('LR007', 'EMP007', 'Sick', '2025-03-18', '2025-03-19', 'Approved', 'Đau răng phải nhổ'),
    ('LR008', 'EMP004', 'Annual', '2025-05-10', '2025-05-15', 'Pending', 'Đám cưới')
  `);
  console.log('  ✅ Đã thêm 8 đơn nghỉ phép');

  // Seed payroll (2 tháng, nhiều nhân viên)
  await connection.query(`
    INSERT INTO payroll (id, employee_id, month, amount, status) VALUES
    ('PR001', 'EMP001', 'Tháng 2/2025', 25000000, 'Paid'),
    ('PR002', 'EMP002', 'Tháng 2/2025', 32000000, 'Paid'),
    ('PR003', 'EMP003', 'Tháng 2/2025', 22000000, 'Paid'),
    ('PR004', 'EMP004', 'Tháng 2/2025', 28000000, 'Paid'),
    ('PR005', 'EMP005', 'Tháng 2/2025', 27000000, 'Paid'),
    ('PR006', 'EMP006', 'Tháng 2/2025', 24000000, 'Paid'),
    ('PR007', 'EMP007', 'Tháng 2/2025', 30000000, 'Paid'),
    ('PR008', 'EMP008', 'Tháng 2/2025', 20000000, 'Paid'),
    ('PR009', 'EMP010', 'Tháng 2/2025', 23000000, 'Paid'),
    ('PR010', 'EMP001', 'Tháng 3/2025', 25000000, 'Paid'),
    ('PR011', 'EMP002', 'Tháng 3/2025', 32000000, 'Paid'),
    ('PR012', 'EMP003', 'Tháng 3/2025', 22000000, 'Pending'),
    ('PR013', 'EMP004', 'Tháng 3/2025', 28000000, 'Paid'),
    ('PR014', 'EMP005', 'Tháng 3/2025', 27000000, 'Pending'),
    ('PR015', 'EMP006', 'Tháng 3/2025', 24000000, 'Paid'),
    ('PR016', 'EMP007', 'Tháng 3/2025', 30000000, 'Pending'),
    ('PR017', 'EMP008', 'Tháng 3/2025', 20000000, 'Pending'),
    ('PR018', 'EMP010', 'Tháng 3/2025', 23000000, 'Pending')
  `);
  console.log('  ✅ Đã thêm 18 bản ghi lương (2 tháng)');

  // Seed candidates (8 ứng viên)
  await connection.query(`
    INSERT INTO candidates (id, name, email, position, status, applied_date) VALUES
    ('CAN001', 'Trần Văn Xuân', 'vanxuan@gmail.com', 'Backend Developer', 'Interviewing', '2025-03-20'),
    ('CAN002', 'Lê Thị Yến', 'thiyen@gmail.com', 'HR Specialist', 'Applied', '2025-03-25'),
    ('CAN003', 'Nguyễn Văn Zinh', 'vanzinh@gmail.com', 'Frontend Developer', 'Offered', '2025-03-10'),
    ('CAN004', 'Phạm Thị Anh', 'thianh@gmail.com', 'UI/UX Designer', 'Applied', '2025-03-28'),
    ('CAN005', 'Hoàng Văn Bình', 'vanbinh@gmail.com', 'DevOps Engineer', 'Interviewing', '2025-03-15'),
    ('CAN006', 'Vũ Thị Châu', 'thichau@gmail.com', 'Data Analyst', 'Rejected', '2025-03-05'),
    ('CAN007', 'Đặng Văn Dũng', 'vandung@gmail.com', 'QA Engineer', 'Applied', '2025-04-01'),
    ('CAN008', 'Ngô Thị Ếm', 'thiem@gmail.com', 'Marketing Executive', 'Interviewing', '2025-03-30')
  `);
  console.log('  ✅ Đã thêm 8 ứng viên');
}

module.exports = { initDatabase };
