# ⬡ SmartAttend — Smart Attendance System

A full-stack Smart Attendance System with a dark industrial dashboard UI, Node.js/Express REST API, and MySQL database.

---

## 📁 Project Structure

```
smart-attendance-system/
├── frontend/               # Pure HTML/CSS/JS frontend
│   ├── index.html          # Dashboard
│   ├── mark-attendance.html
│   ├── students.html
│   ├── reports.html
│   ├── settings.html
│   ├── css/
│   │   └── style.css       # Dark industrial design system
│   └── js/
│       ├── api.js          # API client + mock data
│       ├── dashboard.js
│       ├── mark-attendance.js
│       ├── students.js
│       ├── reports.js
│       └── settings.js
│
├── backend/                # Node.js + Express REST API
│   ├── server.js           # Entry point
│   ├── package.json
│   ├── .env.example        # → copy to .env
│   ├── config/
│   │   └── db.js           # MySQL connection pool
│   ├── middleware/
│   │   └── auth.js         # JWT middleware
│   └── routes/
│       ├── auth.js         # POST /api/auth/login|register
│       ├── students.js     # CRUD /api/students
│       ├── attendance.js   # CRUD /api/attendance
│       ├── dashboard.js    # GET  /api/dashboard/*
│       └── settings.js     # GET/PUT /api/settings
│
└── database/               # MySQL schema & data
    ├── schema.sql          # All tables + default data  ← run first
    ├── seed.sql            # Sample students & attendance
    └── views_procedures.sql # Views & stored procedures
```

---

## 🚀 Quick Start

### 1. Database Setup

```bash
mysql -u root -p < database/schema.sql
mysql -u root -p smart_attendance < database/seed.sql
mysql -u root -p smart_attendance < database/views_procedures.sql
```

Default admin credentials:
- **Email:** admin@smartattend.com
- **Password:** Admin@12345

---

### 2. Backend Setup

```bash
cd backend
cp .env.example .env          # Edit DB credentials & JWT secret
npm install
npm run dev                   # Starts on http://localhost:5000
```

Test the API:
```bash
curl http://localhost:5000/health
```

---

### 3. Frontend Setup

Open `frontend/index.html` in a browser.

**For local dev with live reload:**
```bash
# With VS Code Live Server, or:
cd frontend
npx serve .
```

The frontend ships with mock data so you can explore all pages without a running backend.

---

## 🔌 API Reference

| Method | Endpoint                      | Description              |
|--------|-------------------------------|--------------------------|
| POST   | /api/auth/login               | Login, returns JWT       |
| POST   | /api/auth/register            | Register teacher/admin   |
| GET    | /api/students                 | List all students        |
| POST   | /api/students                 | Add student              |
| PUT    | /api/students/:id             | Update student           |
| DELETE | /api/students/:id             | Soft-delete student      |
| GET    | /api/attendance               | List attendance records  |
| POST   | /api/attendance               | Mark single attendance   |
| POST   | /api/attendance/bulk          | Bulk mark attendance     |
| GET    | /api/attendance/today         | Today's summary          |
| GET    | /api/attendance/report        | Aggregated report        |
| GET    | /api/dashboard                | Dashboard stats          |
| GET    | /api/dashboard/low-attendance | Students below threshold |
| GET    | /api/dashboard/weekly         | Weekly chart data        |
| GET    | /api/settings                 | Get settings             |
| PUT    | /api/settings                 | Update settings          |

All routes except `/api/auth/login` require `Authorization: Bearer <token>`.

---

## 🗄 Database Schema

| Table           | Purpose                          |
|-----------------|----------------------------------|
| `users`         | Admins and teachers              |
| `students`      | Student records (soft-delete)    |
| `attendance`    | Attendance log per student/date  |
| `classes`       | Class/section master             |
| `subjects`      | Subject master                   |
| `settings`      | Key-value app settings           |
| `notifications` | Notification log                 |

**Views:** `v_student_attendance`, `v_daily_summary`, `v_low_attendance`  
**Procedures:** `sp_monthly_report(year, month)`, `sp_student_history(student_id, from, to)`

---

## 🛠 Tech Stack

| Layer    | Technology                        |
|----------|-----------------------------------|
| Frontend | HTML5, CSS3 (custom design), JS   |
| Backend  | Node.js 18+, Express 4            |
| Auth     | JWT (jsonwebtoken), bcryptjs      |
| Database | MySQL 8.0+                        |
| Security | Helmet, CORS, express-rate-limit  |

---

## 📋 Features

- ✅ Dashboard with live stats & weekly bar chart
- ✅ Mark attendance (Present / Absent / Late) with bulk submit
- ✅ Student management — add, edit, soft-delete
- ✅ Reports with date/class/status filters + CSV export
- ✅ Low attendance alerts (configurable threshold)
- ✅ JWT-based authentication
- ✅ Settings panel with toggles
- ✅ Responsive dark industrial UI

---

*Built with ⬡ SmartAttend — Intelligent Attendance Management*
