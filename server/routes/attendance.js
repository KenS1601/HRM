const express = require('express');
const router = express.Router();
const { query } = require('../db');

// GET /api/attendance - Lấy danh sách chấm công
router.get('/', async (req, res) => {
  try {
    const records = await query('SELECT * FROM attendance ORDER BY date DESC, created_at DESC');
    const mapped = records.map(r => ({
      id: r.id,
      employeeId: r.employee_id,
      date: r.date,
      checkIn: r.check_in,
      checkOut: r.check_out,
      status: r.status
    }));
    res.json(mapped);
  } catch (error) {
    console.error('Lỗi lấy danh sách chấm công:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// POST /api/attendance/checkin - Check-in
router.post('/checkin', async (req, res) => {
  try {
    const { employeeId } = req.body;
    const today = new Date().toISOString().split('T')[0];
    const now = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    const id = `ATT${Date.now()}`;

    // Check if already checked in today
    const existing = await query(
      'SELECT * FROM attendance WHERE employee_id = ? AND date = ?',
      [employeeId, today]
    );
    if (existing.length > 0) {
      return res.status(400).json({ error: 'Nhân viên đã check-in hôm nay' });
    }

    await query(
      'INSERT INTO attendance (id, employee_id, date, check_in, status) VALUES (?, ?, ?, ?, ?)',
      [id, employeeId, today, now, 'Present']
    );
    res.status(201).json({ message: 'Check-in thành công', id, checkIn: now });
  } catch (error) {
    console.error('Lỗi check-in:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// PUT /api/attendance/checkout/:employeeId - Check-out
router.put('/checkout/:employeeId', async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const now = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });

    const result = await query(
      'UPDATE attendance SET check_out = ? WHERE employee_id = ? AND date = ?',
      [now, req.params.employeeId, today]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Chưa check-in hôm nay' });
    }
    res.json({ message: 'Check-out thành công', checkOut: now });
  } catch (error) {
    console.error('Lỗi check-out:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

module.exports = router;
