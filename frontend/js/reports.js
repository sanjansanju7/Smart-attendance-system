// reports.js
document.addEventListener('DOMContentLoaded', () => {
  const today = new Date().toISOString().split('T')[0];
  const week  = new Date(Date.now() - 7 * 86400000).toISOString().split('T')[0];
  document.getElementById('fromDate').value = week;
  document.getElementById('toDate').value   = today;
  loadReport();
  document.getElementById('applyFilter').addEventListener('click', loadReport);
  document.getElementById('exportCsvBtn').addEventListener('click', exportCSV);
  document.getElementById('exportPdfBtn').addEventListener('click', () => alert('PDF export coming soon!'));
});

const MOCK_REPORT = [
  { date:'2026-05-12', roll:'CS001', name:'Aarav Sharma',  class:'CSE-A', subject:'Math',    status:'present', by:'Prof. Kumar' },
  { date:'2026-05-12', roll:'CS002', name:'Priya Nair',    class:'CSE-A', subject:'Math',    status:'present', by:'Prof. Kumar' },
  { date:'2026-05-12', roll:'CS003', name:'Rohan Mehta',   class:'CSE-B', subject:'Physics', status:'absent',  by:'Prof. Rao' },
  { date:'2026-05-13', roll:'CS001', name:'Aarav Sharma',  class:'CSE-A', subject:'Physics', status:'late',    by:'Prof. Rao' },
  { date:'2026-05-13', roll:'EC001', name:'Karan Patel',   class:'ECE-A', subject:'CS',      status:'present', by:'Prof. Patel' },
  { date:'2026-05-14', roll:'ME001', name:'Arjun Singh',   class:'MECH-A',subject:'Math',    status:'absent',  by:'Prof. Kumar' },
  { date:'2026-05-15', roll:'CS004', name:'Sneha Pillai',  class:'CSE-B', subject:'English', status:'present', by:'Prof. Sharma' },
  { date:'2026-05-15', roll:'ME002', name:'Ananya Gupta',  class:'MECH-A',subject:'Physics', status:'absent',  by:'Prof. Rao' },
  { date:'2026-05-16', roll:'CS005', name:'Raj Krishnan',  class:'CSE-A', subject:'CS',      status:'present', by:'Prof. Patel' },
  { date:'2026-05-16', roll:'EC002', name:'Divya Reddy',   class:'ECE-A', subject:'Math',    status:'present', by:'Prof. Kumar' },
];

function loadReport() {
  const from   = document.getElementById('fromDate').value;
  const to     = document.getElementById('toDate').value;
  const cls    = document.getElementById('classFilter').value;
  const status = document.getElementById('statusFilter').value;

  let data = MOCK_REPORT.filter(r =>
    r.date >= from && r.date <= to &&
    (!cls    || r.class  === cls)   &&
    (!status || r.status === status)
  );

  const present = data.filter(r => r.status === 'present').length;
  const absent  = data.filter(r => r.status === 'absent').length;
  const rate    = data.length ? Math.round((present / data.length) * 100) + '%' : '—';

  document.getElementById('rPresent').textContent = present;
  document.getElementById('rAbsent').textContent  = absent;
  document.getElementById('rRate').textContent    = rate;

  const tbody = document.getElementById('reportBody');
  if (!data.length) {
    tbody.innerHTML = '<tr><td colspan="7" class="empty-row">No records found for selected filters</td></tr>';
    return;
  }
  tbody.innerHTML = data.map(r => `
    <tr>
      <td><span style="font-family:var(--font-mono);font-size:12px">${r.date}</span></td>
      <td><code>${r.roll}</code></td>
      <td>${r.name}</td>
      <td>${r.class}</td>
      <td>${r.subject}</td>
      <td><span class="badge badge-${r.status}">${r.status}</span></td>
      <td>${r.by}</td>
    </tr>
  `).join('');
}

function exportCSV() {
  const rows = [['Date','Roll No','Name','Class','Subject','Status','Marked By']];
  MOCK_REPORT.forEach(r => rows.push([r.date, r.roll, r.name, r.class, r.subject, r.status, r.by]));
  const csv = rows.map(r => r.join(',')).join('\n');
  const a = document.createElement('a');
  a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
  a.download = 'attendance_report.csv';
  a.click();
}
