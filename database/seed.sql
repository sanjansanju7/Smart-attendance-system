-- =============================================
-- Smart Attendance System — Seed Data
-- Run AFTER schema.sql
-- =============================================

USE smart_attendance;

-- ---- SAMPLE STUDENTS ----
INSERT IGNORE INTO students (roll_no, name, class, email, phone, dob) VALUES
('CS001', 'Aarav Sharma',   'CSE-A', 'aarav@gtu.edu',   '9876543210', '2003-04-12'),
('CS002', 'Priya Nair',     'CSE-A', 'priya@gtu.edu',   '9876543211', '2003-07-18'),
('CS003', 'Rohan Mehta',    'CSE-B', 'rohan@gtu.edu',   '9876543212', '2002-11-05'),
('CS004', 'Sneha Pillai',   'CSE-B', 'sneha@gtu.edu',   '9876543213', '2003-02-28'),
('EC001', 'Karan Patel',    'ECE-A', 'karan@gtu.edu',   '9876543214', '2002-09-01'),
('EC002', 'Divya Reddy',    'ECE-A', 'divya@gtu.edu',   '9876543215', '2003-06-14'),
('ME001', 'Arjun Singh',    'MECH-A','arjun@gtu.edu',   '9876543216', '2002-12-20'),
('ME002', 'Ananya Gupta',   'MECH-A','ananya@gtu.edu',  '9876543217', '2003-03-08'),
('CS005', 'Raj Krishnan',   'CSE-A', 'raj@gtu.edu',     '9876543218', '2003-01-25'),
('CS006', 'Meera Iyer',     'CSE-B', 'meera@gtu.edu',   '9876543219', '2002-08-31'),
('CS007', 'Aditya Joshi',   'CSE-A', 'aditya@gtu.edu',  '9876543220', '2003-05-17'),
('EC003', 'Pooja Verma',    'ECE-A', 'pooja@gtu.edu',   '9876543221', '2003-04-03'),
('ME003', 'Siddharth Roy',  'MECH-A','siddhrath@gtu.edu','9876543222','2002-10-22');

-- ---- SAMPLE ATTENDANCE (last 7 days) ----
INSERT IGNORE INTO attendance (student_id, date, subject, status, marked_by) VALUES
-- Day 1
(1, CURDATE()-7, 'Math',    'present', 1),
(2, CURDATE()-7, 'Math',    'present', 1),
(3, CURDATE()-7, 'Math',    'absent',  1),
(4, CURDATE()-7, 'Math',    'present', 1),
(5, CURDATE()-7, 'Math',    'late',    1),
-- Day 2
(1, CURDATE()-6, 'Physics', 'present', 1),
(2, CURDATE()-6, 'Physics', 'absent',  1),
(3, CURDATE()-6, 'Physics', 'present', 1),
(6, CURDATE()-6, 'Physics', 'present', 1),
(7, CURDATE()-6, 'Physics', 'absent',  1),
-- Day 3
(1, CURDATE()-5, 'CS',      'present', 1),
(2, CURDATE()-5, 'CS',      'present', 1),
(8, CURDATE()-5, 'CS',      'absent',  1),
(9, CURDATE()-5, 'CS',      'present', 1),
(10,CURDATE()-5, 'CS',      'late',    1),
-- Day 4
(1, CURDATE()-4, 'English', 'present', 1),
(3, CURDATE()-4, 'English', 'absent',  1),
(4, CURDATE()-4, 'English', 'present', 1),
(5, CURDATE()-4, 'English', 'present', 1),
(11,CURDATE()-4, 'English', 'absent',  1),
-- Day 5
(1, CURDATE()-3, 'Math',    'present', 1),
(2, CURDATE()-3, 'Math',    'present', 1),
(6, CURDATE()-3, 'Math',    'present', 1),
(12,CURDATE()-3, 'Math',    'absent',  1),
(13,CURDATE()-3, 'Math',    'present', 1),
-- Today
(1, CURDATE(),   'CS',      'present', 1),
(2, CURDATE(),   'CS',      'present', 1),
(3, CURDATE(),   'CS',      'absent',  1),
(4, CURDATE(),   'CS',      'present', 1),
(5, CURDATE(),   'CS',      'late',    1),
(6, CURDATE(),   'CS',      'present', 1),
(7, CURDATE(),   'CS',      'absent',  1),
(8, CURDATE(),   'CS',      'absent',  1),
(9, CURDATE(),   'CS',      'present', 1),
(10,CURDATE(),   'CS',      'present', 1);
