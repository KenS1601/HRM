const express = require('express');
const router = express.Router();
const { query } = require('../db');

// GET /api/candidates - Lấy danh sách ứng viên
router.get('/', async (req, res) => {
  try {
    const candidates = await query('SELECT * FROM candidates ORDER BY created_at DESC');
    const mapped = candidates.map(c => ({
      id: c.id,
      name: c.name,
      email: c.email,
      position: c.position,
      status: c.status,
      appliedDate: c.applied_date
    }));
    res.json(mapped);
  } catch (error) {
    console.error('Lỗi lấy danh sách ứng viên:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// GET /api/candidates/:id - Lấy chi tiết ứng viên
router.get('/:id', async (req, res) => {
  try {
    const candidates = await query('SELECT * FROM candidates WHERE id = ?', [req.params.id]);
    if (candidates.length === 0) {
      return res.status(404).json({ error: 'Không tìm thấy ứng viên' });
    }
    const c = candidates[0];
    res.json({
      id: c.id,
      name: c.name,
      email: c.email,
      position: c.position,
      status: c.status,
      appliedDate: c.applied_date
    });
  } catch (error) {
    console.error('Lỗi lấy chi tiết ứng viên:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// POST /api/candidates - Thêm ứng viên mới
router.post('/', async (req, res) => {
  try {
    const { id, name, email, position, status, appliedDate } = req.body;
    const candidateId = id || `CAN${Date.now()}`;
    await query(
      'INSERT INTO candidates (id, name, email, position, status, applied_date) VALUES (?, ?, ?, ?, ?, ?)',
      [candidateId, name, email, position, status || 'Applied', appliedDate]
    );
    res.status(201).json({ message: 'Thêm ứng viên thành công', id: candidateId });
  } catch (error) {
    console.error('Lỗi thêm ứng viên:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// PUT /api/candidates/:id - Cập nhật ứng viên  
router.put('/:id', async (req, res) => {
  try {
    const { name, email, position, status, appliedDate } = req.body;
    const result = await query(
      'UPDATE candidates SET name = ?, email = ?, position = ?, status = ?, applied_date = ? WHERE id = ?',
      [name, email, position, status, appliedDate, req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Không tìm thấy ứng viên' });
    }
    res.json({ message: 'Cập nhật ứng viên thành công' });
  } catch (error) {
    console.error('Lỗi cập nhật ứng viên:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// DELETE /api/candidates/:id - Xóa ứng viên
router.delete('/:id', async (req, res) => {
  try {
    const result = await query('DELETE FROM candidates WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Không tìm thấy ứng viên' });
    }
    res.json({ message: 'Xóa ứng viên thành công' });
  } catch (error) {
    console.error('Lỗi xóa ứng viên:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

module.exports = router;
