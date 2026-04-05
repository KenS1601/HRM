const express = require('express');
const router = express.Router();
const { query } = require('../db');

// GET /api/leave - Lấy danh sách đơn nghỉ phép (hỗ trợ filter theo employeeId)
router.get('/', async (req, res) => {
  try {
    const { employeeId } = req.query;
    let sql = 'SELECT * FROM leave_requests';
    const params = [];
    if (employeeId) {
      sql += ' WHERE employee_id = ?';
      params.push(employeeId);
    }
    sql += ' ORDER BY created_at DESC';
    const requests = await query(sql, params);
    const mapped = requests.map(r => ({
      id: r.id,
      employeeId: r.employee_id,
      type: r.type,
      startDate: r.start_date,
      endDate: r.end_date,
      status: r.status,
      reason: r.reason
    }));
    res.json(mapped);
  } catch (error) {
    console.error('Lỗi lấy đơn nghỉ phép:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// POST /api/leave - Tạo đơn nghỉ phép mới
router.post('/', async (req, res) => {
  try {
    const { id, employeeId, type, startDate, endDate, reason } = req.body;
    const leaveId = id || `LR${Date.now()}`;
    await query(
      `INSERT INTO leave_requests (id, employee_id, type, start_date, end_date, status, reason) 
       VALUES (?, ?, ?, ?, ?, 'Pending', ?)`,
      [leaveId, employeeId, type, startDate, endDate, reason]
    );
    res.status(201).json({ message: 'Tạo đơn nghỉ phép thành công', id: leaveId });
  } catch (error) {
    console.error('Lỗi tạo đơn nghỉ phép:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// PUT /api/leave/:id/status - Duyệt/từ chối đơn nghỉ
router.put('/:id/status', async (req, res) => {
  try {
    const { status } = req.body; // 'Approved' or 'Rejected'
    if (!['Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({ error: 'Trạng thái không hợp lệ' });
    }

    const result = await query(
      'UPDATE leave_requests SET status = ? WHERE id = ?',
      [status, req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Không tìm thấy đơn nghỉ' });
    }

    // If approved, update employee status to 'On Leave'
    if (status === 'Approved') {
      const [leaveReq] = await query('SELECT employee_id FROM leave_requests WHERE id = ?', [req.params.id]);
      if (leaveReq) {
        await query('UPDATE employees SET status = ? WHERE id = ?', ['On Leave', leaveReq.employee_id]);
      }
    }

    res.json({ message: `Đơn nghỉ đã được ${status === 'Approved' ? 'duyệt' : 'từ chối'}` });
  } catch (error) {
    console.error('Lỗi cập nhật đơn nghỉ:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});
// PUT /api/leave/:id - Cập nhật đơn nghỉ phép
router.put('/:id', async (req, res) => {
  try {
    const { type, startDate, endDate, reason, status } = req.body;
    const result = await query(
      'UPDATE leave_requests SET type = ?, start_date = ?, end_date = ?, reason = ?, status = ? WHERE id = ?',
      [type, startDate, endDate, reason, status, req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Không tìm thấy đơn nghỉ' });
    }
    res.json({ message: 'Cập nhật đơn nghỉ thành công' });
  } catch (error) {
    console.error('Lỗi cập nhật đơn nghỉ:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// DELETE /api/leave/:id - Xóa đơn nghỉ phép
router.delete('/:id', async (req, res) => {
  try {
    const result = await query('DELETE FROM leave_requests WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Không tìm thấy đơn nghỉ' });
    }
    res.json({ message: 'Xóa đơn nghỉ thành công' });
  } catch (error) {
    console.error('Lỗi xóa đơn nghỉ:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

module.exports = router;
