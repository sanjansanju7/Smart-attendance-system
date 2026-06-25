// routes/attendance.js
const express = require('express');
const router  = express.Router();
const db      = require('../config/db');
const authMw  = require('../middleware/auth');

// GET /api/attendance — list records
router.get('/', authMw, async (req, res) => {
  const { from, to, class: cls, student_id, status, subject } = req.query;
  try {
    let sql = `
      SELECT a.*, s.name, s.roll_no, s.class,
             u.name AS marked_by_name
      FROM attendance a
      JOIN students s ON s.id = a.student_id
      LEFT JOIN users u ON u.id = a.marked_by
      WHERE 1=1
    `;
    const params = [];
    if (from)       { sql += ' AND a.date >= ?';          params.push(from); }
    if (to)         { sql += ' AND a.date <= ?';          params.push(to); }
    if (cls)        { sql += ' AND s.class = ?';          params.push(cls); }
    if (student_id) { sql += ' AND a.student_id = ?';     params.push(student_id); }
    if (status)     { sql += ' AND a.status = ?';         params.push(status); }
    if (subject)    { sql += ' AND a.subject = ?';        params.push(subject); }
    sql += ' ORDER BY a.date DESC, s.roll_no';

    const [rows] = await db.query(sql, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/attendance/today
router.get('/today', authMw, async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const [rows] = await db.query(`
      SELECT
        COUNT(*) AS total,
        SUM(status = 'present') AS present,
        SUM(status = 'absent')  AS absent,
        SUM(status = 'late')    AS late
      FROM attendance
      WHERE date = ?
    `, [today]);
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/attendance — single mark
router.post('/', authMw, async (req, res) => {
  const { student_id, date, subject, status, remark } = req.body;
  if (!student_id || !date || !status) {
    return res.status(400).json({ success: false, message: 'student_id, date, status are required' });
  }
  try {
    await db.query(
      `INSERT INTO attendance (student_id, date, subject, status, remark, marked_by)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE status=VALUES(status), remark=VALUES(remark), marked_by=VALUES(marked_by)`,
      [student_id, date, subject || 'General', status, remark || null, req.user.id]
    );
    res.status(201).json({ success: true, message: 'Attendance marked' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/attendance/bulk
router.post('/bulk', authMw, async (req, res) => {
  const { records } = req.body;          // [ { student_id, date, subject, status, remark } ]
  if (!Array.isArray(records) || !records.length) {
    return res.status(400).json({ success: false, message: 'records array required' });
  }
  try {
    const values = records.map(r => [
      r.student_id, r.date, r.subject || 'General', r.status, r.remark || null, req.user.id
    ]);
    await db.query(
      `INSERT INTO attendance (student_id, date, subject, status, remark, marked_by)
       VALUES ?
       ON DUPLICATE KEY UPDATE status=VALUES(status), remark=VALUES(remark), marked_by=VALUES(marked_by)`,
      [values]
    );
    res.json({ success: true, message: `${records.length} records saved` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/attendance/report — aggregated per student
router.get('/report', authMw, async (req, res) => {
  const { from, to, class: cls } = req.query;
  try {
    let sql = `
      SELECT s.id, s.roll_no, s.name, s.class,
        COUNT(a.id)                         AS total_days,
        SUM(a.status = 'present')           AS present,
        SUM(a.status = 'absent')            AS absent,
        SUM(a.status = 'late')              AS late,
        ROUND(SUM(a.status = 'present') / NULLIF(COUNT(a.id),0) * 100, 2) AS pct
      FROM students s
      LEFT JOIN attendance a ON a.student_id = s.id
      WHERE s.deleted_at IS NULL
    `;
    const params = [];
    if (from) { sql += ' AND a.date >= ?'; params.push(from); }
    if (to)   { sql += ' AND a.date <= ?'; params.push(to); }
    if (cls)  { sql += ' AND s.class = ?'; params.push(cls); }
    sql += ' GROUP BY s.id ORDER BY pct ASC';

    const [rows] = await db.query(sql, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
