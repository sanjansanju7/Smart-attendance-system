-- =============================================
-- Smart Attendance System — Views & Procedures
-- =============================================

USE smart_attendance;

-- ---- VIEW: Student Attendance Summary ----
CREATE OR REPLACE VIEW v_student_attendance AS
SELECT
  s.id,
  s.roll_no,
  s.name,
  s.class,
  s.email,
  s.phone,
  COUNT(a.id)                                           AS total_classes,
  SUM(a.status = 'present')                             AS present,
  SUM(a.status = 'absent')                              AS absent,
  SUM(a.status = 'late')                                AS late,
  ROUND(SUM(a.status = 'present') / NULLIF(COUNT(a.id),0) * 100, 2) AS attendance_pct,
  CASE
    WHEN SUM(a.status='present')/NULLIF(COUNT(a.id),0)*100 >= 80 THEN 'Good'
    WHEN SUM(a.status='present')/NULLIF(COUNT(a.id),0)*100 >= 60 THEN 'Average'
    ELSE 'Poor'
  END AS attendance_status
FROM students s
LEFT JOIN attendance a ON a.student_id = s.id
WHERE s.deleted_at IS NULL
GROUP BY s.id;

-- ---- VIEW: Daily Summary ----
CREATE OR REPLACE VIEW v_daily_summary AS
SELECT
  a.date,
  COUNT(DISTINCT a.student_id)        AS total_marked,
  SUM(a.status = 'present')           AS present,
  SUM(a.status = 'absent')            AS absent,
  SUM(a.status = 'late')              AS late,
  ROUND(SUM(a.status='present') / NULLIF(COUNT(*),0) * 100, 1) AS attendance_pct
FROM attendance a
GROUP BY a.date
ORDER BY a.date DESC;

-- ---- VIEW: Low Attendance Students ----
CREATE OR REPLACE VIEW v_low_attendance AS
SELECT * FROM v_student_attendance
WHERE attendance_pct < 75
ORDER BY attendance_pct ASC;

-- ---- STORED PROCEDURE: Monthly Report ----
DELIMITER //
CREATE PROCEDURE IF NOT EXISTS sp_monthly_report(
  IN p_year  INT,
  IN p_month INT
)
BEGIN
  SELECT
    s.roll_no,
    s.name,
    s.class,
    COUNT(a.id)                    AS working_days,
    SUM(a.status='present')        AS present,
    SUM(a.status='absent')         AS absent,
    SUM(a.status='late')           AS late,
    ROUND(SUM(a.status='present')/NULLIF(COUNT(a.id),0)*100,1) AS percentage
  FROM students s
  LEFT JOIN attendance a ON a.student_id = s.id
    AND YEAR(a.date)  = p_year
    AND MONTH(a.date) = p_month
  WHERE s.deleted_at IS NULL
  GROUP BY s.id
  ORDER BY s.class, s.roll_no;
END//
DELIMITER ;

-- Usage: CALL sp_monthly_report(2026, 5);

-- ---- STORED PROCEDURE: Student History ----
DELIMITER //
CREATE PROCEDURE IF NOT EXISTS sp_student_history(
  IN p_student_id INT,
  IN p_from       DATE,
  IN p_to         DATE
)
BEGIN
  SELECT
    a.date,
    a.subject,
    a.status,
    a.remark,
    u.name AS marked_by
  FROM attendance a
  LEFT JOIN users u ON u.id = a.marked_by
  WHERE a.student_id = p_student_id
    AND a.date BETWEEN p_from AND p_to
  ORDER BY a.date DESC;
END//
DELIMITER ;
