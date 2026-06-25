// mark-attendance.js
let students = [...MOCK_STUDENTS];
let attendance = {};

document.addEventListener('DOMContentLoaded', () => {
  setDate();
  document.getElementById('dateField').value = new Date().toISOString().split('T')[0];
  renderTable(students);
  updateStats();

  document.getElementById('searchInput').addEventListener('input', filterStudents);
  document.getElementById('classFilter').addEventListener('change', filterStudents);
  document.getElementById('selectAll').addEventListener('click', selectAllPresent);
  document.getElementById('submitBtn').addEventListener('click', submitAttendance);
});

function filterStudents() {
  const q   = document.getElementById('searchInput').value.toLowerCase();
  const cls = document.getElementById('classFilter').value;
  const filtered = students.filter(s =>
    (s.name.toLowerCase().includes(q) || s.roll.toLowerCase().includes(q)) &&
    (!cls || s.class === cls)
  );
  renderTable(filtered);
}

function renderTable(list) {
  const tbody = document.getElementById('attendanceBody');
  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="8" class="empty-row">No students found</td></tr>';
    return;
  }
  tbody.innerHTML = list.map((s, i) => `
    <tr>
      <td>${i + 1}</td>
      <td><code>${s.roll}</code></td>
      <td>${s.name}</td>
      <td>${s.class}</td>
      <td>
        <div class="radio-group">
          <label id="lbl-p-${s.id}" class="${attendance[s.id] === 'present' ? 'selected-present' : ''}">
            <input type="radio" name="att-${s.id}" value="present" ${attendance[s.id]==='present'?'checked':''}
              onchange="setStatus(${s.id},'present')"/> Present
          </label>
        </div>
      </td>
      <td>
        <div class="radio-group">
          <label id="lbl-a-${s.id}" class="${attendance[s.id] === 'absent' ? 'selected-absent' : ''}">
            <input type="radio" name="att-${s.id}" value="absent" ${attendance[s.id]==='absent'?'checked':''}
              onchange="setStatus(${s.id},'absent')"/> Absent
          </label>
        </div>
      </td>
      <td>
        <div class="radio-group">
          <label id="lbl-l-${s.id}" class="${attendance[s.id] === 'late' ? 'selected-late' : ''}">
            <input type="radio" name="att-${s.id}" value="late" ${attendance[s.id]==='late'?'checked':''}
              onchange="setStatus(${s.id},'late')"/> Late
          </label>
        </div>
      </td>
      <td>
        <input class="remark-input" type="text" placeholder="optional note"
          id="remark-${s.id}" value="${attendance['rem_'+s.id]||''}"/>
      </td>
    </tr>
  `).join('');
  updateStats();
}

function setStatus(id, status) {
  attendance[id] = status;
  updateStats();
  // Update label classes
  ['present','absent','late'].forEach(s => {
    const lbl = document.getElementById(`lbl-${s[0]}-${id}`);
    if (lbl) lbl.className = attendance[id] === s ? `selected-${s}` : '';
  });
}

function updateStats() {
  const ids = students.map(s => s.id);
  const present  = ids.filter(id => attendance[id] === 'present').length;
  const absent   = ids.filter(id => attendance[id] === 'absent').length;
  const late     = ids.filter(id => attendance[id] === 'late').length;
  const unmarked = ids.length - present - absent - late;

  document.getElementById('qTotal').textContent    = ids.length;
  document.getElementById('qPresent').textContent  = present;
  document.getElementById('qAbsent').textContent   = absent;
  document.getElementById('qUnmarked').textContent = unmarked;
}

function selectAllPresent() {
  students.forEach(s => { attendance[s.id] = 'present'; });
  filterStudents();
  updateStats();
}

async function submitAttendance() {
  const date    = document.getElementById('dateField').value;
  const subject = document.getElementById('subjectFilter').value || 'General';
  const payload = students.map(s => ({
    student_id: s.id,
    status:     attendance[s.id] || 'absent',
    remark:     document.getElementById(`remark-${s.id}`)?.value || '',
    date, subject,
  }));

  // In production: await API.bulkMark(payload)
  console.log('Submitting:', payload);
  showToast('✅ Attendance submitted successfully!');
}
