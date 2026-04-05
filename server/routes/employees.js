const express = require('express');
const router = express.Router();
const { query } = require('../db');

// GET /api/employees - Lấy danh sách nhân viên
router.get('/', async (req, res) => {
  try {
    const employees = await query('SELECT * FROM employees ORDER BY created_at DESC');
    // Map snake_case to camelCase for frontend compatibility
    const mapped = employees.map(emp => ({
      id: emp.id,
      name: emp.name,
      email: emp.email,
      role: emp.role,
      department: emp.department,
      status: emp.status,
      joinDate: emp.join_date,
      salary: Number(emp.salary),
      avatar: emp.avatar
    }));
    res.json(mapped);
  } catch (error) {
    console.error('Lỗi lấy danh sách nhân viên:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// GET /api/employees/:id - Lấy chi tiết nhân viên
router.get('/:id', async (req, res) => {
  try {
    const employees = await query('SELECT * FROM employees WHERE id = ?', [req.params.id]);
    if (employees.length === 0) {
      return res.status(404).json({ error: 'Không tìm thấy nhân viên' });
    }
    const emp = employees[0];
    res.json({
      id: emp.id,
      name: emp.name,
      email: emp.email,
      role: emp.role,
      department: emp.department,
      status: emp.status,
      joinDate: emp.join_date,
      salary: Number(emp.salary),
      avatar: emp.avatar
    });
  } catch (error) {
    console.error('Lỗi lấy chi tiết nhân viên:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// POST /api/employees - Thêm nhân viên mới
router.post('/', async (req, res) => {
  try {
    const { id, name, email, role, department, status, joinDate, salary, avatar } = req.body;
    await query(
      `INSERT INTO employees (id, name, email, role, department, status, join_date, salary, avatar) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, name, email, role, department, status || 'Active', joinDate, salary, avatar || null]
    );
    res.status(201).json({ message: 'Thêm nhân viên thành công', id });
  } catch (error) {
    console.error('Lỗi thêm nhân viên:', error);
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Email hoặc ID đã tồn tại' });
    }
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// PUT /api/employees/:id - Cập nhật nhân viên
router.put('/:id', async (req, res) => {
  try {
    const { name, email, role, department, status, joinDate, salary, avatar } = req.body;
    const result = await query(
      `UPDATE employees SET name = ?, email = ?, role = ?, department = ?, status = ?, join_date = ?, salary = ?, avatar = ?
       WHERE id = ?`,
      [name, email, role, department, status, joinDate, salary, avatar || null, req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Không tìm thấy nhân viên' });
    }
    res.json({ message: 'Cập nhật thành công' });
  } catch (error) {
    console.error('Lỗi cập nhật nhân viên:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// DELETE /api/employees/:id - Xóa nhân viên
router.delete('/:id', async (req, res) => {
  try {
    const result = await query('DELETE FROM employees WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Không tìm thấy nhân viên' });
    }
    res.json({ message: 'Xóa nhân viên thành công' });
  } catch (error) {
    console.error('Lỗi xóa nhân viên:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

module.exports = router;
