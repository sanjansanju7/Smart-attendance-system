// routes/students.js
const express  = require('express');
const router   = express.Router();
const db       = require('../config/db');
const authMw   = require('../middleware/auth');
const { body, validationResult } = require('express-validator');

// GET /api/students
router.get('/', authMw, async (req, res) => {
  try {
    const { class: cls, search } = req.query;
    let sql = `
      SELECT s.*,
        COALESCE(ROUND(
          SUM(a.status = 'present') / NULLIF(COUNT(a.id), 0) * 100
        ), 0) AS attendance_pct
      FROM students s
      LEFT JOIN attendance a ON a.student_id = s.id
      WHERE s.deleted_at IS NULL
    `;
    const params = [];
    if (cls)    { sql += ' AND s.class = ?';                           params.push(cls); }
    if (search) { sql += ' AND (s.name LIKE ? OR s.roll_no LIKE ?)';  params.push(`%${search}%`, `%${search}%`); }
    sql += ' GROUP BY s.id ORDER BY s.roll_no';

    const [rows] = await db.query(sql, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/students/:id
router.get('/:id', authMw, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM students WHERE id = ? AND deleted_at IS NULL', [req.params.id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Student not found' });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/students
router.post('/', authMw, [
  body('roll_no').notEmpty().trim(),
  body('name').notEmpty().trim(),
  body('class').notEmpty(),
  body('email').optional().isEmail().normalizeEmail(),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

  const { roll_no, name, class: cls, email, phone, dob, address } = req.body;
  try {
    const [dup] = await db.query('SELECT id FROM students WHERE roll_no = ?', [roll_no]);
    if (dup.length) return res.status(409).json({ success: false, message: 'Roll number already exists' });

    const [result] = await db.query(
      'INSERT INTO students (roll_no, name, class, email, phone, dob, address) VALUES (?,?,?,?,?,?,?)',
      [roll_no, name, cls, email || null, phone || null, dob || null, address || null]
    );
    res.status(201).json({ success: true, message: 'Student added', id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// PUT /api/students/:id
router.put('/:id', authMw, async (req, res) => {
  const { name, class: cls, email, phone, dob, address } = req.body;
  try {
    await db.query(
      'UPDATE students SET name=?, class=?, email=?, phone=?, dob=?, address=?, updated_at=NOW() WHERE id=?',
      [name, cls, email || null, phone || null, dob || null, address || null, req.params.id]
    );
    res.json({ success: true, message: 'Student updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// DELETE /api/students/:id  (soft delete)
router.delete('/:id', authMw, async (req, res) => {
  try {
    await db.query('UPDATE students SET deleted_at = NOW() WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Student deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
