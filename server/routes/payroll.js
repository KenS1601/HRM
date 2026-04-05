const express = require('express');
const router = express.Router();
const { query } = require('../db');

// GET /api/payroll - Lấy bảng lương (hỗ trợ filter theo month, employeeId)
router.get('/', async (req, res) => {
  try {
    const { month, employeeId } = req.query;
    let sql = 'SELECT * FROM payroll';
    const params = [];
    const conditions = [];
    if (month) { conditions.push('month = ?'); params.push(month); }
    if (employeeId) { conditions.push('employee_id = ?'); params.push(employeeId); }
    if (conditions.length > 0) sql += ' WHERE ' + conditions.join(' AND ');
    sql += ' ORDER BY created_at DESC';
    const records = await query(sql, params);
    const mapped = records.map(r => ({
      id: r.id,
      employeeId: r.employee_id,
      month: r.month,
      amount: Number(r.amount),
      status: r.status
    }));
    res.json(mapped);
  } catch (error) {
    console.error('Lỗi lấy bảng lương:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// POST /api/payroll - Tạo bản ghi lương mới
router.post('/', async (req, res) => {
  try {
    const { id, employeeId, month, amount, status } = req.body;
    const payrollId = id || `PR${Date.now()}`;
    await query(
      'INSERT INTO payroll (id, employee_id, month, amount, status) VALUES (?, ?, ?, ?, ?)',
      [payrollId, employeeId, month, amount, status || 'Pending']
    );
    res.status(201).json({ message: 'Tạo bản ghi lương thành công', id: payrollId });
  } catch (error) {
    console.error('Lỗi tạo bản ghi lương:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// PUT /api/payroll/:id/status - Cập nhật trạng thái thanh toán
router.put('/:id/status', async (req, res) => {
  try {
    const { status } = req.body; // 'Paid' or 'Pending'
    if (!['Paid', 'Pending'].includes(status)) {
      return res.status(400).json({ error: 'Trạng thái không hợp lệ' });
    }

    const result = await query(
      'UPDATE payroll SET status = ? WHERE id = ?',
      [status, req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Không tìm thấy bản ghi lương' });
    }
    res.json({ message: 'Cập nhật trạng thái thành công' });
  } catch (error) {
    console.error('Lỗi cập nhật trạng thái lương:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

module.exports = router;
