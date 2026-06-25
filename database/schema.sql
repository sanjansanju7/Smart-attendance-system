-- =============================================
-- Smart Attendance System — Full Schema
-- MySQL 8.0+
-- Run: mysql -u root -p < schema.sql
-- =============================================

CREATE DATABASE IF NOT EXISTS smart_attendance
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE smart_attendance;

-- ---- USERS (Admins & Teachers) ----
CREATE TABLE IF NOT EXISTS users (
  id            INT          UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role          ENUM('admin','teacher') NOT NULL DEFAULT 'teacher',
  is_active     TINYINT(1)   NOT NULL DEFAULT 1,
  created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (email)
) ENGINE=InnoDB;

-- ---- STUDENTS ----
CREATE TABLE IF NOT EXISTS students (
  id            INT          UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  roll_no       VARCHAR(20)  NOT NULL UNIQUE,
  name          VARCHAR(150) NOT NULL,
  class         VARCHAR(30)  NOT NULL,
  email         VARCHAR(150),
  phone         VARCHAR(20),
  dob           DATE,
  address       TEXT,
  photo_url     VARCHAR(500),
  deleted_at    TIMESTAMP    NULL DEFAULT NULL,        -- soft delete
  created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_roll   (roll_no),
  INDEX idx_class  (class),
  INDEX idx_del    (deleted_at)
) ENGINE=InnoDB;

-- ---- ATTENDANCE ----
CREATE TABLE IF NOT EXISTS attendance (
  id            INT          UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  student_id    INT          UNSIGNED NOT NULL,
  date          DATE         NOT NULL,
  subject       VARCHAR(80)  NOT NULL DEFAULT 'General',
  status        ENUM('present','absent','late','excused') NOT NULL DEFAULT 'absent',
  remark        VARCHAR(255),
  marked_by     INT          UNSIGNED,                 -- FK to users.id
  created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  UNIQUE  KEY uq_att   (student_id, date, subject),
  FOREIGN KEY fk_att_student (student_id) REFERENCES students(id) ON DELETE CASCADE,
  FOREIGN KEY fk_att_user    (marked_by)  REFERENCES users(id)    ON DELETE SET NULL,
  INDEX idx_att_date    (date),
  INDEX idx_att_status  (status),
  INDEX idx_att_subject (subject)
) ENGINE=InnoDB;

-- ---- CLASSES / SECTIONS ----
CREATE TABLE IF NOT EXISTS classes (
  id         INT         UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(50) NOT NULL UNIQUE,
  teacher_id INT         UNSIGNED,
  created_at TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY fk_cls_teacher (teacher_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ---- SUBJECTS ----
CREATE TABLE IF NOT EXISTS subjects (
  id         INT         UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(100) NOT NULL,
  class_id   INT          UNSIGNED,
  teacher_id INT          UNSIGNED,
  FOREIGN KEY fk_sub_class   (class_id)   REFERENCES classes(id) ON DELETE SET NULL,
  FOREIGN KEY fk_sub_teacher (teacher_id) REFERENCES users(id)   ON DELETE SET NULL
) ENGINE=InnoDB;

-- ---- SETTINGS ----
CREATE TABLE IF NOT EXISTS settings (
  `key`      VARCHAR(100) NOT NULL PRIMARY KEY,
  `value`    TEXT,
  updated_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ---- NOTIFICATIONS LOG ----
CREATE TABLE IF NOT EXISTS notifications (
  id         INT          UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  student_id INT          UNSIGNED NOT NULL,
  type       ENUM('email','sms','both') DEFAULT 'email',
  message    TEXT,
  sent_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY fk_notif_student (student_id) REFERENCES students(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- =============================================
-- DEFAULT ADMIN USER
-- password: Admin@12345 (bcrypt hash)
-- =============================================
INSERT IGNORE INTO users (name, email, password_hash, role)
VALUES (
  'System Admin',
  'admin@smartattend.com',
  '$2a$12$K8vVlDz0GFiV3WGp1AOKZuCj23S0h8sIaM3gMxjJV0RfqEf3nXLyW',
  'admin'
);

-- Default settings
INSERT IGNORE INTO settings VALUES
  ('institution_name',    'Global Tech University', NOW()),
  ('admin_email',         'admin@smartattend.com',  NOW()),
  ('academic_year',       '2025-2026',              NOW()),
  ('attendance_threshold','75',                     NOW()),
  ('working_days',        '5',                      NOW()),
  ('grace_period_mins',   '10',                     NOW()),
  ('email_alerts',        '1',                      NOW()),
  ('sms_alerts',          '0',                      NOW()),
  ('daily_summary',       '1',                      NOW());

-- Default classes
INSERT IGNORE INTO classes (name) VALUES
  ('CSE-A'),('CSE-B'),('ECE-A'),('MECH-A');
