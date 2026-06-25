// dashboard.js
document.addEventListener('DOMContentLoaded', () => {
  setDate();
  loadStats();
  drawChart();
  loadActivity();
  loadAlerts();
});

function loadStats() {
  // In production: fetch from API.getDashboard()
  const present = 72, absent = 28, total = 100, avg = 84;
  animateValue('presentCount', 0, present, 800);
  animateValue('absentCount',  0, absent,  800);
  animateValue('totalCount',   0, total,   800);
  document.getElementById('avgAttendance').textContent = avg + '%';
}

function animateValue(id, start, end, duration) {
  const el = document.getElementById(id);
  if (!el) return;
  const step = (end - start) / (duration / 16);
  let current = start;
  const timer = setInterval(() => {
    current = Math.min(current + step, end);
    el.textContent = Math.round(current);
    if (current >= end) clearInterval(timer);
  }, 16);
}

function drawChart() {
  const canvas = document.getElementById('attendanceChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  const present = [68, 75, 80, 70, 72];
  const absent  = [32, 25, 20, 30, 28];
  const W = canvas.width, H = canvas.height;
  const pad = { top: 20, right: 20, bottom: 36, left: 40 };
  const chartW = W - pad.left - pad.right;
  const chartH = H - pad.top - pad.bottom;
  const barW = (chartW / days.length) * 0.28;
  const gap   = (chartW / days.length) * 0.1;

  // Background
  ctx.fillStyle = '#13151c';
  ctx.fillRect(0, 0, W, H);

  // Grid lines
  ctx.strokeStyle = '#1e2130';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const y = pad.top + (chartH / 4) * i;
    ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(W - pad.right, y); ctx.stroke();
    ctx.fillStyle = '#55596e';
    ctx.font = '10px Space Mono, monospace';
    ctx.fillText(100 - i * 25, 4, y + 4);
  }

  // Bars
  days.forEach((day, i) => {
    const x = pad.left + (chartW / days.length) * i + gap;
    const pxH = (present[i] / 100) * chartH;
    const axH = (absent[i] / 100) * chartH;

    // Present bar
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.roundRect(x, pad.top + chartH - pxH, barW, pxH, [4,4,0,0]);
    ctx.fill();

    // Absent bar
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.roundRect(x + barW + 4, pad.top + chartH - axH, barW, axH, [4,4,0,0]);
    ctx.fill();

    // Day label
    ctx.fillStyle = '#8b8fa8';
    ctx.font = '11px Syne, sans-serif';
    ctx.fillText(day, x + barW / 2 - 8, H - 10);
  });

  // Legend
  ctx.fillStyle = '#22c55e'; ctx.fillRect(W - 140, 10, 12, 12);
  ctx.fillStyle = '#ecedf5'; ctx.font = '11px Syne, sans-serif'; ctx.fillText('Present', W - 123, 20);
  ctx.fillStyle = '#ef4444'; ctx.fillRect(W - 68, 10, 12, 12);
  ctx.fillStyle = '#ecedf5'; ctx.fillText('Absent', W - 51, 20);
}

function loadActivity() {
  const activities = [
    { name: 'Aarav Sharma checked in', time: '08:45 AM', dot: 'green' },
    { name: 'Rohan Mehta marked absent', time: '09:00 AM', dot: 'red' },
    { name: 'Priya Nair arrived late', time: '09:15 AM', dot: 'yellow' },
    { name: 'Attendance submitted — CSE-A', time: '09:30 AM', dot: 'green' },
    { name: 'Meera Iyer checked in', time: '09:45 AM', dot: 'green' },
  ];

  const ul = document.getElementById('activityList');
  ul.innerHTML = activities.map(a => `
    <li class="activity-item">
      <span class="activity-dot ${a.dot}"></span>
      <div class="activity-info">
        <span class="activity-name">${a.name}</span>
        <span class="activity-time">${a.time}</span>
      </div>
    </li>
  `).join('');
}

function loadAlerts() {
  const low = MOCK_STUDENTS.filter(s => s.attendance < 75);
  document.getElementById('alertCount').textContent = low.length;
  const tbody = document.getElementById('alertBody');
  if (!low.length) {
    tbody.innerHTML = '<tr><td colspan="4" class="empty-row">No low attendance alerts 🎉</td></tr>';
    return;
  }
  tbody.innerHTML = low.map(s => `
    <tr>
      <td>${s.name}</td>
      <td><code>${s.roll}</code></td>
      <td><span class="${pctClass(s.attendance)}">${s.attendance}%</span></td>
      <td><button class="btn-icon" onclick="alert('Notification sent to ${s.name}')">📧 Notify</button></td>
    </tr>
  `).join('');
}
