// students.js
let allStudents = [...MOCK_STUDENTS];
let editingId = null;

document.addEventListener('DOMContentLoaded', () => {
  renderStudents(allStudents);
  document.getElementById('searchInput').addEventListener('input', filter);
  document.getElementById('classFilter').addEventListener('change', filter);
  document.getElementById('addStudentBtn').addEventListener('click', openAddModal);
  document.getElementById('modalClose').addEventListener('click', closeModal);
  document.getElementById('cancelBtn').addEventListener('click', closeModal);
  document.getElementById('saveBtn').addEventListener('click', saveStudent);
});

function filter() {
  const q   = document.getElementById('searchInput').value.toLowerCase();
  const cls = document.getElementById('classFilter').value;
  const f = allStudents.filter(s =>
    (s.name.toLowerCase().includes(q) || s.roll.toLowerCase().includes(q)) &&
    (!cls || s.class === cls)
  );
  renderStudents(f);
}

function renderStudents(list) {
  const tbody = document.getElementById('studentsBody');
  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="7" class="empty-row">No students found</td></tr>';
    return;
  }
  tbody.innerHTML = list.map(s => `
    <tr>
      <td><code>${s.roll}</code></td>
      <td><strong>${s.name}</strong></td>
      <td>${s.class}</td>
      <td>${s.email}</td>
      <td>${s.phone}</td>
      <td><span class="${pctClass(s.attendance)}">${s.attendance}%</span></td>
      <td>
        <button class="btn-icon" onclick="openEditModal(${s.id})">✏️ Edit</button>
        <button class="btn-icon btn-icon-del" onclick="deleteStudent(${s.id})">🗑</button>
      </td>
    </tr>
  `).join('');
}

function openAddModal() {
  editingId = null;
  document.getElementById('modalTitle').textContent = 'Add Student';
  ['roll','name','class','email','phone','dob'].forEach(f => {
    const el = document.getElementById('f_' + f);
    if (el) el.value = '';
  });
  document.getElementById('f_class').value = 'CSE-A';
  document.getElementById('modalOverlay').style.display = 'flex';
}

function openEditModal(id) {
  const s = allStudents.find(x => x.id === id);
  if (!s) return;
  editingId = id;
  document.getElementById('modalTitle').textContent = 'Edit Student';
  document.getElementById('f_roll').value  = s.roll;
  document.getElementById('f_name').value  = s.name;
  document.getElementById('f_class').value = s.class;
  document.getElementById('f_email').value = s.email;
  document.getElementById('f_phone').value = s.phone;
  document.getElementById('modalOverlay').style.display = 'flex';
}

function closeModal() {
  document.getElementById('modalOverlay').style.display = 'none';
}

function saveStudent() {
  const data = {
    roll:  document.getElementById('f_roll').value.trim(),
    name:  document.getElementById('f_name').value.trim(),
    class: document.getElementById('f_class').value,
    email: document.getElementById('f_email').value.trim(),
    phone: document.getElementById('f_phone').value.trim(),
    attendance: 0,
  };

  if (!data.roll || !data.name) { showToast('⚠ Roll no and name are required'); return; }

  if (editingId) {
    const idx = allStudents.findIndex(s => s.id === editingId);
    if (idx !== -1) {
      allStudents[idx] = { ...allStudents[idx], ...data };
      // In production: API.updateStudent(editingId, data)
    }
    showToast('✅ Student updated!');
  } else {
    const newStudent = { id: Date.now(), ...data, attendance: 0 };
    allStudents.push(newStudent);
    // In production: API.addStudent(data)
    showToast('✅ Student added!');
  }

  closeModal();
  renderStudents(allStudents);
}

function deleteStudent(id) {
  if (!confirm('Delete this student? This cannot be undone.')) return;
  allStudents = allStudents.filter(s => s.id !== id);
  // In production: API.deleteStudent(id)
  renderStudents(allStudents);
  showToast('🗑 Student deleted');
}
