// =============================================
// api.js — Central API client for SmartAttend
// =============================================

const API_BASE = 'http://localhost:5000/api';

const API = {
  // --- Students ---
  getStudents:  (params = {}) => get('/students', params),
  getStudent:   (id)          => get(`/students/${id}`),
  addStudent:   (data)        => post('/students', data),
  updateStudent:(id, data)    => put(`/students/${id}`, data),
  deleteStudent:(id)          => del(`/students/${id}`),

  // --- Attendance ---
  getAttendance:(params = {}) => get('/attendance', params),
  markAttendance:(data)       => post('/attendance', data),
  bulkMark:     (data)        => post('/attendance/bulk', data),
  getToday:     ()            => get('/attendance/today'),
  getReport:    (params = {}) => get('/attendance/report', params),

  // --- Dashboard ---
  getDashboard: ()            => get('/dashboard'),
  getLowAttendance: ()        => get('/dashboard/low-attendance'),
  getActivity:  ()            => get('/dashboard/activity'),

  // --- Settings ---
  getSettings:  ()            => get('/settings'),
  saveSettings: (data)        => put('/settings', data),
};

async function get(path, params = {}) {
  const qs = new URLSearchParams(params).toString();
  const url = `${API_BASE}${path}${qs ? '?' + qs : ''}`;
  const res = await fetch(url, { headers: { 'Authorization': 'Bearer ' + getToken() } });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

async function post(path, data) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + getToken() },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

async function put(path, data) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + getToken() },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

async function del(path) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'DELETE',
    headers: { 'Authorization': 'Bearer ' + getToken() },
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

function getToken() {
  return localStorage.getItem('token') || '';
}

// ---- Utilities ----
function showToast(msg, duration = 2500) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), duration);
}

function setDate() {
  const el = document.getElementById('currentDate');
  if (el) el.textContent = new Date().toLocaleDateString('en-US', { weekday:'long', year:'numeric', month:'long', day:'numeric' });
}

function pctClass(p) {
  if (p >= 80) return 'pct-high';
  if (p >= 60) return 'pct-medium';
  return 'pct-low';
}

// ---- Mock Data (for demo without backend) ----
const MOCK_STUDENTS = [
  { id:1, roll:'CS001', name:'Aarav Sharma',   class:'CSE-A', email:'aarav@gtu.edu',   phone:'9876543210', attendance:92 },
  { id:2, roll:'CS002', name:'Priya Nair',     class:'CSE-A', email:'priya@gtu.edu',   phone:'9876543211', attendance:78 },
  { id:3, roll:'CS003', name:'Rohan Mehta',    class:'CSE-B', email:'rohan@gtu.edu',   phone:'9876543212', attendance:55 },
  { id:4, roll:'CS004', name:'Sneha Pillai',   class:'CSE-B', email:'sneha@gtu.edu',   phone:'9876543213', attendance:88 },
  { id:5, roll:'EC001', name:'Karan Patel',    class:'ECE-A', email:'karan@gtu.edu',   phone:'9876543214', attendance:65 },
  { id:6, roll:'EC002', name:'Divya Reddy',    class:'ECE-A', email:'divya@gtu.edu',   phone:'9876543215', attendance:91 },
  { id:7, roll:'ME001', name:'Arjun Singh',    class:'MECH-A',email:'arjun@gtu.edu',   phone:'9876543216', attendance:72 },
  { id:8, roll:'ME002', name:'Ananya Gupta',   class:'MECH-A',email:'ananya@gtu.edu',  phone:'9876543217', attendance:48 },
  { id:9, roll:'CS005', name:'Raj Krishnan',   class:'CSE-A', email:'raj@gtu.edu',     phone:'9876543218', attendance:83 },
  { id:10,roll:'CS006', name:'Meera Iyer',     class:'CSE-B', email:'meera@gtu.edu',   phone:'9876543219', attendance:70 },
];
