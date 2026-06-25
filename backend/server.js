// =============================================
// server.js — Smart Attendance System API
// =============================================

require('dotenv').config();
const express    = require('express');
const cors       = require('cors');
const helmet     = require('helmet');
const morgan     = require('morgan');
const rateLimit  = require('express-rate-limit');

const authRoutes       = require('./routes/auth');
const studentRoutes    = require('./routes/students');
const attendanceRoutes = require('./routes/attendance');
const dashboardRoutes  = require('./routes/dashboard');
const settingsRoutes   = require('./routes/settings');

const app  = express();
const PORT = process.env.PORT || 5000;

// ---- Security ----
app.use(helmet());
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:5500', 'http://localhost:5500'],
  credentials: true,
}));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 200, message: 'Too many requests' }));

// ---- Middleware ----
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// ---- Routes ----
app.use('/api/auth',       authRoutes);
app.use('/api/students',   studentRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/dashboard',  dashboardRoutes);
app.use('/api/settings',   settingsRoutes);

// ---- Health Check ----
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString(), version: '1.0.0' });
});

// ---- 404 ----
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// ---- Error Handler ----
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
  });
});

app.listen(PORT, () => {
  console.log(`
  ┌─────────────────────────────────────┐
  │   SmartAttend API running on :${PORT}  │
  │   ENV: ${process.env.NODE_ENV || 'development'}               │
  └─────────────────────────────────────┘
  `);
});

module.exports = app;
