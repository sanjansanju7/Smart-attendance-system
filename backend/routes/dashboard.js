// routes/dashboard.js
const express = require('express');
const router  = express.Router();
const db      = require('../config/db');
const authMw  = require('../middleware/auth');

// GET /api/dashboard
router.get('/', authMw, async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const [[stats]]  = await db.query(`
      SELECT
        (SELECT COUNT(*) FROM students WHERE deleted_at IS NULL) AS total_students,
        SUM(a.status='present') AS present_today,
        SUM(a.status='absent')  AS absent_today,
        COUNT(DISTINCT a.student_id) AS marked_today
      FROM attendance a WHERE a.date = ?
    `, [today]);

    const [[avgRow]] = await db.query(`
      SELECT ROUND(AVG(pct), 1) AS avg_attendance FROM (
        SELECT student_id, ROUND(SUM(status='present')/COUNT(*)*100,1) AS pct
        FROM attendance
        WHERE date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
        GROUP BY student_id
      ) t
    `);

    res.json({
      success: true,
      data: {
        total_students:  stats.total_students,
        present_today:   stats.present_today || 0,
        absent_today:    stats.absent_today  || 0,
        avg_attendance:  avgRow.avg_attendance || 0,
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/dashboard/low-attendance
router.get('/low-attendance', authMw, async (req, res) => {
  const threshold = req.query.threshold || 75;
  try {
    const [rows] = await db.query(`
      SELECT s.id, s.roll_no, s.name, s.class,
        ROUND(SUM(a.status='present') / NULLIF(COUNT(a.id),0) * 100, 1) AS pct
      FROM students s
      JOIN attendance a ON a.student_id = s.id
      WHERE s.deleted_at IS NULL
      GROUP BY s.id
      HAVING pct < ?
      ORDER BY pct ASC
      LIMIT 20
    `, [threshold]);
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/dashboard/activity
router.get('/activity', authMw, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT a.id, a.status, a.created_at, s.name AS student_name, u.name AS marked_by
      FROM attendance a
      JOIN students s ON s.id = a.student_id
      LEFT JOIN users u ON u.id = a.marked_by
      ORDER BY a.created_at DESC
      LIMIT 10
    `);
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/dashboard/weekly
router.get('/weekly', authMw, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        DATE_FORMAT(date,'%a') AS day,
        SUM(status='present') AS present,
        SUM(status='absent')  AS absent,
        SUM(status='late')    AS late,
        COUNT(*)              AS total
      FROM attendance
      WHERE date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
      GROUP BY date
      ORDER BY date
    `);
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
