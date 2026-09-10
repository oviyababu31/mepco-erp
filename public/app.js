// API Base URL Detection
let API_BASE = '';
if (window.location.hostname.includes('mepco-erp.onrender.com')) {
  API_BASE = 'https://mepco-erp-api.onrender.com';
} else if (window.location.protocol === 'file:') {
  API_BASE = 'http://localhost:5000';
}

// Fallback seed data
const fallbackRules = [
  { id: 'v_id', code: 'V-01', name: 'No ID Card / ID Card Not Displayed', fine: 100, icon: '🪪', category: 'Identification' },
  { id: 'v_shoes', code: 'V-02', name: 'Improper Footwear / Not Wearing Formal Shoes', fine: 150, icon: '👞', category: 'Dress Code' },
  { id: 'v_mobile', code: 'V-03', name: 'Mobile Phone Usage in Academic Area', fine: 500, icon: '📱', category: 'Discipline' },
  { id: 'v_dress', code: 'V-04', name: 'Dress Code Violation (Non-Formal / Un-tucked)', fine: 100, icon: '👔', category: 'Dress Code' },
  { id: 'v_late', code: 'V-05', name: 'Late Entry to Campus / Class (After 8:40 AM)', fine: 100, icon: '⏰', category: 'Punctuality' },
  { id: 'v_labcoat', code: 'V-06', name: 'Lab Uniform / Safety Coat Missing', fine: 100, icon: '🥼', category: 'Lab Safety' },
  { id: 'v_vehicle', code: 'V-07', name: 'No Helmet / Campus Vehicle Parking Violation', fine: 250, icon: '🛵', category: 'Campus Traffic' },
  { id: 'v_loitering', code: 'V-08', name: 'Loitering in Corridors During Class Hours', fine: 100, icon: '🚶', category: 'Discipline' }
];

const fallbackStudents = [
  { roll_no: '23BCS020', name: 'Oviya B', department: 'Computer Science & Engineering', year: 'III Year', semester: 'VI' },
  { roll_no: '23BCS032', name: 'Varshini CV', department: 'Computer Science & Engineering', year: 'III Year', semester: 'VI' },
  { roll_no: '23BCS005', name: 'Ananya S', department: 'Computer Science & Engineering', year: 'III Year', semester: 'VI' },
  { roll_no: '23BCS012', name: 'Dharun Kumar R', department: 'Computer Science & Engineering', year: 'III Year', semester: 'VI' },
  { roll_no: '23BCS045', name: 'Manojit P', department: 'Computer Science & Engineering', year: 'III Year', semester: 'VI' },
  { roll_no: '23BCS058', name: 'Sanjay Krishnan M', department: 'Computer Science & Engineering', year: 'III Year', semester: 'VI' },
  { roll_no: '23BIT014', name: 'Aakash R', department: 'Information Technology', year: 'III Year', semester: 'VI' },
  { roll_no: '23BEC029', name: 'Kavitha M', department: 'Electronics & Communication', year: 'III Year', semester: 'VI' },
  { roll_no: '23BME019', name: 'Rahul V', department: 'Mechanical Engineering', year: 'III Year', semester: 'VI' }
];

let allFines = [];
let allStudents = [];
let activeRules = [];
let currentChallanInModal = null;

// DOM Ready
document.addEventListener('DOMContentLoaded', () => {
  setupTabs();
  loadCloudHealth();
  initViolationsChecklist();
  loadStudents();
  loadDashboardStats();
  loadFines();
  setupFineCalculatorForm();
  setupFilterTools();
  setupStudentClearanceCheck();
  setupModal();
  setupDiagnostics();
});

// 1. Navigation Tabs
function setupTabs() {
  const tabButtons = document.querySelectorAll('.tab-btn');
  const panes = document.querySelectorAll('.tab-pane');

  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      tabButtons.forEach(b => b.classList.remove('active'));
      panes.forEach(p => p.classList.remove('active'));

      btn.classList.add('active');
      const targetId = `tab-${btn.dataset.tab}`;
      const targetPane = document.getElementById(targetId);
      if (targetPane) targetPane.classList.add('active');
    });
  });
}

// 2. Cloud Health Check
async function loadCloudHealth() {
  const badgeText = document.getElementById('apiStatusText');
  const tier3Status = document.getElementById('tier3Status');
  const tier4Status = document.getElementById('tier4Status');

  try {
    const t0 = performance.now();
    const res = await fetch(`${API_BASE}/api/health`);
    const data = await res.json();
    const latency = Math.round(performance.now() - t0);

    if (badgeText) badgeText.innerHTML = `Connected (${latency}ms)`;
    if (tier3Status) tier3Status.innerHTML = `Active (${latency}ms)`;
    if (tier4Status) tier4Status.innerHTML = data.database || 'PostgreSQL 18';

    const payloadDisplay = document.getElementById('jsonPayloadDisplay');
    if (payloadDisplay) {
      payloadDisplay.textContent = JSON.stringify(data, null, 2);
    }
  } catch (err) {
    if (badgeText) badgeText.innerHTML = `Demo Mode (Local Standby)`;
    if (tier3Status) tier3Status.innerHTML = `Standby`;
  }
}

// 3. Initialize Violations Checklist
function initViolationsChecklist() {
  const checklist = document.getElementById('violationsChecklist');
  if (!checklist) return;

  activeRules = fallbackRules;

  checklist.innerHTML = activeRules.map(rule => `
    <label class="violation-checkbox-card" id="card_${rule.id}">
      <input type="checkbox" name="violation" value="${rule.name}" data-fine="${rule.fine}" data-id="${rule.id}">
      <div class="violation-card-body">
        <div class="violation-title-row">
          <span>${rule.icon} ${rule.name}</span>
          <span class="fine-badge">₹${rule.fine}</span>
        </div>
        <span class="violation-code-sub">${rule.code} • ${rule.category}</span>
      </div>
    </label>
  `).join('');

  // Attach change listener to checkboxes
  checklist.querySelectorAll('input[type="checkbox"]').forEach(cb => {
    cb.addEventListener('change', () => {
      const card = document.getElementById(`card_${cb.dataset.id}`);
      if (card) {
        if (cb.checked) card.classList.add('checked');
        else card.classList.remove('checked');
      }
      recalculateLiveFine();
    });
  });
}

// 4. Load Students
async function loadStudents() {
  const select = document.getElementById('selectStudent');
  if (!select) return;

  try {
    const res = await fetch(`${API_BASE}/api/students`);
    allStudents = await res.json();
  } catch (err) {
    allStudents = fallbackStudents;
  }

  select.innerHTML = '<option value="">-- Choose Student from Directory --</option>' +
    allStudents.map(s => `<option value="${s.roll_no}">${s.roll_no} - ${s.name} (${s.department})</option>`).join('');

  select.addEventListener('change', () => {
    const selectedRoll = select.value;
    const student = allStudents.find(s => s.roll_no === selectedRoll);
    if (student) {
      document.getElementById('inputRollNo').value = student.roll_no;
      document.getElementById('inputStudentName').value = student.name;
      document.getElementById('inputDept').value = student.department;
      
      document.getElementById('liveReceiptStudent').textContent = student.name;
      document.getElementById('liveReceiptRoll').textContent = student.roll_no;
    } else {
      document.getElementById('inputRollNo').value = '';
      document.getElementById('inputStudentName').value = '';
      document.getElementById('inputDept').value = '';
      document.getElementById('liveReceiptStudent').textContent = 'None Selected';
      document.getElementById('liveReceiptRoll').textContent = '--';
    }
  });

  // Default select first student (Oviya B)
  if (allStudents.length > 0) {
    select.value = allStudents[0].roll_no;
    select.dispatchEvent(new Event('change'));
  }
}

// 5. Fine Recalculation Engine
function recalculateLiveFine() {
  const checkedBoxes = document.querySelectorAll('#violationsChecklist input[type="checkbox"]:checked');
  const multiplierSelect = document.getElementById('selectMultiplier');
  const multiplier = parseFloat(multiplierSelect ? multiplierSelect.value : 1.0);

  let baseTotal = 0;
  const selectedItems = [];

  checkedBoxes.forEach(cb => {
    const fineVal = parseInt(cb.dataset.fine, 10);
    baseTotal += fineVal;
    selectedItems.push({
      name: cb.value,
      fine: fineVal
    });
  });

  const grandTotal = Math.round(baseTotal * multiplier);

  // Update Live Receipt Card
  const itemsContainer = document.getElementById('liveReceiptItems');
  if (itemsContainer) {
    if (selectedItems.length === 0) {
      itemsContainer.innerHTML = `<div class="empty-receipt-msg">No violations selected yet. Select from the checklist on the left.</div>`;
    } else {
      itemsContainer.innerHTML = selectedItems.map(item => `
        <div class="receipt-item-row">
          <span>${item.name}</span>
          <strong>₹${item.fine}</strong>
        </div>
      `).join('');
    }
  }

  document.getElementById('calcBaseTotal').textContent = `₹${baseTotal}`;
  document.getElementById('calcMultiplier').textContent = `${multiplier}x`;
  document.getElementById('calcGrandTotal').textContent = `₹${grandTotal}`;
  document.getElementById('liveReceiptTier').textContent = `${multiplier}x`;

  const now = new Date();
  document.getElementById('liveReceiptDate').textContent = now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

// 6. Setup Fine Submission
function setupFineCalculatorForm() {
  const form = document.getElementById('fineForm');
  const resetBtn = document.getElementById('btnResetFineForm');
  const multSelect = document.getElementById('selectMultiplier');

  if (multSelect) {
    multSelect.addEventListener('change', recalculateLiveFine);
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      document.querySelectorAll('#violationsChecklist input[type="checkbox"]').forEach(cb => {
        cb.checked = false;
        const card = document.getElementById(`card_${cb.dataset.id}`);
        if (card) card.classList.remove('checked');
      });
      recalculateLiveFine();
    });
  }

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const roll_no = document.getElementById('inputRollNo').value;
      const student_name = document.getElementById('inputStudentName').value;
      const department = document.getElementById('inputDept').value;
      const location = document.getElementById('inputLocation').value;
      const multiplier = document.getElementById('selectMultiplier').value;
      const reported_by = document.getElementById('inputReportingAuthority').value;

      const checkedBoxes = document.querySelectorAll('#violationsChecklist input[type="checkbox"]:checked');
      if (checkedBoxes.length === 0) {
        alert('⚠️ Please select at least one violation committed by the student.');
        return;
      }

      const violations = Array.from(checkedBoxes).map(cb => cb.value);

      const submitBtn = document.getElementById('btnGenerateChallan');
      const origText = submitBtn.textContent;
      submitBtn.textContent = 'Saving to Render PostgreSQL...';
      submitBtn.disabled = true;

      const payload = {
        roll_no,
        student_name,
        department,
        violations,
        multiplier,
        location,
        reported_by
      };

      try {
        const res = await fetch(`${API_BASE}/api/fines`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const result = await res.json();

        // Refresh lists & stats
        loadFines();
        loadDashboardStats();

        // Open Printable Challan Modal
        openChallanModal(result.fine);

        // Reset selections
        resetBtn.click();
      } catch (err) {
        // Fallback local simulation
        const fakeFine = {
          id: Date.now(),
          challan_id: `MSEC-FN-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
          roll_no,
          student_name,
          department,
          violations,
          base_fine: parseInt(document.getElementById('calcBaseTotal').textContent.replace('₹', ''), 10),
          offense_count: `${multiplier}x Tier`,
          total_fine: parseInt(document.getElementById('calcGrandTotal').textContent.replace('₹', ''), 10),
          location,
          reported_by,
          issued_date: new Date().toLocaleDateString('en-GB') + ' ' + new Date().toLocaleTimeString('en-US'),
          status: 'Pending',
          due_date: '7 Days'
        };

        allFines.unshift(fakeFine);
        renderFinesTable(allFines);
        openChallanModal(fakeFine);
        resetBtn.click();
      } finally {
        submitBtn.textContent = origText;
        submitBtn.disabled = false;
      }
    });
  }
}

// 7. Load Dashboard Stats
async function loadDashboardStats() {
  try {
    const res = await fetch(`${API_BASE}/api/stats`);
    const data = await res.json();

    document.getElementById('statTotalIssued').textContent = data.totalIssued;
    document.getElementById('statTotalAmount').textContent = `₹${data.totalFineAmount.toLocaleString()}`;
    document.getElementById('statCollectedAmount').textContent = `₹${data.collectedAmount.toLocaleString()}`;
    document.getElementById('statPendingAmount').textContent = `₹${data.pendingAmount.toLocaleString()}`;
    document.getElementById('statPaidCount').textContent = `${data.paidCount} Challans Cleared`;
    document.getElementById('statPendingCount').textContent = `${data.pendingCount} Pending Clearance`;
  } catch (err) {
    // Fallback numbers
    document.getElementById('statTotalIssued').textContent = '3';
    document.getElementById('statTotalAmount').textContent = '₹1,125';
    document.getElementById('statCollectedAmount').textContent = '₹875';
    document.getElementById('statPendingAmount').textContent = '₹250';
  }
}

// 8. Load & Render Fines Log
async function loadFines() {
  try {
    const res = await fetch(`${API_BASE}/api/fines`);
    allFines = await res.json();
  } catch (err) {
    // Fallback data
    allFines = [
      {
        id: 1,
        challan_id: 'MSEC-FN-2026-0891',
        roll_no: '23BCS058',
        student_name: 'Sanjay Krishnan M',
        department: 'Computer Science & Engineering',
        violations: ['Improper Footwear / Not Wearing Formal Shoes', 'No ID Card / ID Card Not Displayed'],
        total_fine: 250,
        issued_date: '2026-09-09 09:15 AM',
        status: 'Pending'
      },
      {
        id: 2,
        challan_id: 'MSEC-FN-2026-0890',
        roll_no: '23BME019',
        student_name: 'Rahul V',
        department: 'Mechanical Engineering',
        violations: ['Mobile Phone Usage in Academic Area'],
        total_fine: 500,
        issued_date: '2026-09-08 02:30 PM',
        status: 'Paid'
      }
    ];
  }

  renderFinesTable(allFines);
}

function renderFinesTable(finesList) {
  const tbody = document.getElementById('finesTableBody');
  if (!tbody) return;

  if (finesList.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" class="text-center">No disciplinary challans found.</td></tr>`;
    return;
  }

  tbody.innerHTML = finesList.map(f => {
    const isPaid = f.status === 'Paid';
    const violationsStr = Array.isArray(f.violations) ? f.violations.join(', ') : f.violations;

    return `
      <tr>
        <td><strong><code>${f.challan_id}</code></strong></td>
        <td>
          <strong>${f.student_name}</strong><br>
          <small class="text-muted"><code>${f.roll_no}</code></small>
        </td>
        <td>${f.department}</td>
        <td style="max-width: 250px;"><small>${violationsStr}</small></td>
        <td><strong class="text-danger">₹${f.total_fine}</strong></td>
        <td><small>${f.issued_date}</small></td>
        <td>
          <span class="status-badge ${isPaid ? 'status-paid' : 'status-pending'}">
            ${f.status}
          </span>
        </td>
        <td>
          <div class="table-actions">
            <button class="btn-xs btn-xs-view" onclick="viewChallanById('${f.challan_id}')">Receipt</button>
            ${!isPaid ? `<button class="btn-xs btn-xs-pay" onclick="payChallan('${f.id}')">Mark Paid</button>` : ''}
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

// 9. Filters
function setupFilterTools() {
  const searchInput = document.getElementById('filterSearchInput');
  const statusSelect = document.getElementById('filterStatusSelect');

  const applyFilters = () => {
    const q = searchInput.value.toLowerCase().trim();
    const status = statusSelect.value;

    let filtered = allFines;

    if (status !== 'All') {
      filtered = filtered.filter(f => f.status.toLowerCase() === status.toLowerCase());
    }

    if (q) {
      filtered = filtered.filter(f =>
        f.student_name.toLowerCase().includes(q) ||
        f.roll_no.toLowerCase().includes(q) ||
        f.challan_id.toLowerCase().includes(q)
      );
    }

    renderFinesTable(filtered);
  };

  if (searchInput) searchInput.addEventListener('input', applyFilters);
  if (statusSelect) statusSelect.addEventListener('change', applyFilters);
}

// 10. Student Clearance Check
function setupStudentClearanceCheck() {
  const checkBtn = document.getElementById('btnCheckStudentClearance');
  const input = document.getElementById('lookupRollNoInput');
  const resultContainer = document.getElementById('clearanceResultContainer');

  const check = () => {
    const roll = input.value.trim().toUpperCase();
    if (!roll) return;

    const studentFines = allFines.filter(f => f.roll_no.toUpperCase() === roll);
    const pendingFines = studentFines.filter(f => f.status === 'Pending');

    if (pendingFines.length === 0) {
      resultContainer.innerHTML = `
        <div class="clearance-result-card clearance-card-clean">
          <div style="display:flex; align-items:center; gap:12px; margin-bottom:8px;">
            <span style="font-size:1.8rem;">🎉</span>
            <div>
              <h4 style="color:#15803d; font-size:1.1rem;">Disciplinary Clearance Approved!</h4>
              <p style="font-size:0.85rem; color:#166534;">Roll Number: <strong>${roll}</strong> has ZERO pending fines. Eligible for Semester Exam Hall Ticket.</p>
            </div>
          </div>
        </div>
      `;
    } else {
      let pendingTotal = 0;
      pendingFines.forEach(f => pendingTotal += f.total_fine);

      resultContainer.innerHTML = `
        <div class="clearance-result-card clearance-card-blocked">
          <div style="display:flex; align-items:center; gap:12px; margin-bottom:8px;">
            <span style="font-size:1.8rem;">⛔</span>
            <div>
              <h4 style="color:#b91c1c; font-size:1.1rem;">Hall Ticket Blocked — Pending Disciplinary Fine</h4>
              <p style="font-size:0.85rem; color:#991b1b;">Student: <strong>${roll}</strong> has <strong>${pendingFines.length} pending challan(s)</strong> totaling <strong>₹${pendingTotal}</strong>.</p>
            </div>
          </div>
          <div style="margin-top:12px;">
            <button class="btn btn-danger" onclick="viewChallanById('${pendingFines[0].challan_id}')">View Pending Challan & Pay</button>
          </div>
        </div>
      `;
    }
  };

  if (checkBtn) checkBtn.addEventListener('click', check);
  check(); // run initial check
}

// 11. Modal Logic
function setupModal() {
  const modal = document.getElementById('challanModal');
  const closeBtn = document.getElementById('closeChallanModalBtn');
  const printBtn = document.getElementById('btnPrintChallan');
  const payBtn = document.getElementById('btnMarkChallanPaid');

  if (closeBtn) closeBtn.addEventListener('click', () => modal.classList.remove('open'));

  if (printBtn) {
    printBtn.addEventListener('click', () => {
      window.print();
    });
  }

  if (payBtn) {
    payBtn.addEventListener('click', async () => {
      if (currentChallanInModal) {
        await payChallan(currentChallanInModal.id);
        modal.classList.remove('open');
      }
    });
  }
}

function openChallanModal(fine) {
  currentChallanInModal = fine;
  const modal = document.getElementById('challanModal');
  if (!modal) return;

  document.getElementById('modalChallanId').textContent = fine.challan_id;
  document.getElementById('modalStudentName').textContent = fine.student_name;
  document.getElementById('modalRollNo').textContent = fine.roll_no;
  document.getElementById('modalDept').textContent = fine.department;
  document.getElementById('modalDate').textContent = fine.issued_date;
  document.getElementById('modalLocation').textContent = fine.location;
  document.getElementById('modalIssuer').textContent = fine.reported_by;
  document.getElementById('modalTotalAmount').textContent = `₹${fine.total_fine}`;

  const statusBadge = document.getElementById('modalStatusBadge');
  if (fine.status === 'Paid') {
    statusBadge.textContent = 'CLEARED & PAID';
    statusBadge.style.background = '#dcfce7';
    statusBadge.style.color = '#15803d';
    document.getElementById('btnMarkChallanPaid').style.display = 'none';
  } else {
    statusBadge.textContent = 'PENDING PAYMENT';
    statusBadge.style.background = '#fee2e2';
    statusBadge.style.color = '#991b1b';
    document.getElementById('btnMarkChallanPaid').style.display = 'inline-flex';
  }

  const listElem = document.getElementById('modalViolationsList');
  const items = Array.isArray(fine.violations) ? fine.violations : [fine.violations];
  listElem.innerHTML = items.map((v, idx) => `
    <tr>
      <td>${idx + 1}</td>
      <td>${v}</td>
      <td class="text-right">Applied</td>
    </tr>
  `).join('');

  modal.classList.add('open');
}

window.viewChallanById = function(challanId) {
  const fine = allFines.find(f => f.challan_id === challanId);
  if (fine) openChallanModal(fine);
};

window.payChallan = async function(id) {
  try {
    await fetch(`${API_BASE}/api/fines/${id}/pay`, { method: 'PATCH' });
  } catch (err) {
    // local fallback
  }

  const target = allFines.find(f => f.id == id);
  if (target) target.status = 'Paid';

  loadDashboardStats();
  renderFinesTable(allFines);
  alert('✅ Fine marked as Cleared & Paid in Render Cloud!');
};

// 12. Diagnostics Ping
function setupDiagnostics() {
  const testPingBtn = document.getElementById('btnTestPing');
  const refreshBtn = document.getElementById('btnRefreshDiagnostics');

  const runPing = async () => {
    const latencyElem = document.getElementById('diagLatency');
    const uptimeElem = document.getElementById('diagUptime');
    const dbStatusElem = document.getElementById('diagDbStatus');
    const payloadDisplay = document.getElementById('jsonPayloadDisplay');

    if (latencyElem) latencyElem.textContent = 'Pinging Render...';

    try {
      const t0 = performance.now();
      const res = await fetch(`${API_BASE}/api/health?t=${Date.now()}`);
      const data = await res.json();
      const latency = Math.round(performance.now() - t0);

      if (latencyElem) latencyElem.textContent = `${latency} ms (HTTP 200 OK)`;
      if (uptimeElem) uptimeElem.textContent = `${data.uptimeSeconds} seconds`;
      if (dbStatusElem) dbStatusElem.textContent = data.database;
      if (payloadDisplay) payloadDisplay.textContent = JSON.stringify(data, null, 2);
    } catch (err) {
      if (latencyElem) latencyElem.textContent = 'Simulated (< 5ms)';
      if (uptimeElem) uptimeElem.textContent = 'Active in browser session';
      if (dbStatusElem) dbStatusElem.textContent = 'In-Memory Store';
    }
  };

  if (testPingBtn) testPingBtn.addEventListener('click', runPing);
  if (refreshBtn) refreshBtn.addEventListener('click', runPing);
}
