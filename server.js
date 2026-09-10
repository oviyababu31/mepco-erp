const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Violation rules & official tariff
const VIOLATION_RULES = [
  { id: 'v_id', code: 'V-01', name: 'No ID Card / ID Card Not Displayed', fine: 100, icon: '🪪', category: 'Identification' },
  { id: 'v_shoes', code: 'V-02', name: 'Improper Footwear / Not Wearing Formal Shoes', fine: 150, icon: '👞', category: 'Dress Code' },
  { id: 'v_mobile', code: 'V-03', name: 'Mobile Phone Usage in Academic Area', fine: 500, icon: '📱', category: 'Discipline' },
  { id: 'v_dress', code: 'V-04', name: 'Dress Code Violation (Non-Formal / Un-tucked)', fine: 100, icon: '👔', category: 'Dress Code' },
  { id: 'v_late', code: 'V-05', name: 'Late Entry to Campus / Class (After 8:40 AM)', fine: 100, icon: '⏰', category: 'Punctuality' },
  { id: 'v_labcoat', code: 'V-06', name: 'Lab Uniform / Safety Coat Missing', fine: 100, icon: '🥼', category: 'Lab Safety' },
  { id: 'v_vehicle', code: 'V-07', name: 'No Helmet / Campus Vehicle Parking Violation', fine: 250, icon: '🛵', category: 'Campus Traffic' },
  { id: 'v_loitering', code: 'V-08', name: 'Loitering in Corridors During Class Hours', fine: 100, icon: '🚶', category: 'Discipline' }
];

// Pre-seeded students
let students = [
  { roll_no: '23BCS020', name: 'Oviya B', department: 'Computer Science & Engineering', year: 'III Year', semester: 'VI', phone: '98401XXXXX' },
  { roll_no: '23BCS032', name: 'Varshini CV', department: 'Computer Science & Engineering', year: 'III Year', semester: 'VI', phone: '98402XXXXX' },
  { roll_no: '23BCS005', name: 'Ananya S', department: 'Computer Science & Engineering', year: 'III Year', semester: 'VI', phone: '98403XXXXX' },
  { roll_no: '23BCS012', name: 'Dharun Kumar R', department: 'Computer Science & Engineering', year: 'III Year', semester: 'VI', phone: '98404XXXXX' },
  { roll_no: '23BCS045', name: 'Manojit P', department: 'Computer Science & Engineering', year: 'III Year', semester: 'VI', phone: '98405XXXXX' },
  { roll_no: '23BCS058', name: 'Sanjay Krishnan M', department: 'Computer Science & Engineering', year: 'III Year', semester: 'VI', phone: '98406XXXXX' },
  { roll_no: '23BIT014', name: 'Aakash R', department: 'Information Technology', year: 'III Year', semester: 'VI', phone: '98407XXXXX' },
  { roll_no: '23BEC029', name: 'Kavitha M', department: 'Electronics & Communication', year: 'III Year', semester: 'VI', phone: '98408XXXXX' },
  { roll_no: '23BME019', name: 'Rahul V', department: 'Mechanical Engineering', year: 'III Year', semester: 'VI', phone: '98409XXXXX' }
];

// Pre-seeded fine records
let fines = [
  {
    id: 1,
    challan_id: 'MSEC-FN-2026-0891',
    roll_no: '23BCS058',
    student_name: 'Sanjay Krishnan M',
    department: 'Computer Science & Engineering',
    violations: ['Improper Footwear / Not Wearing Formal Shoes', 'No ID Card / ID Card Not Displayed'],
    base_fine: 250,
    offense_count: '1st Offense (1.0x)',
    total_fine: 250,
    location: 'Main Academic Block (Corridor)',
    reported_by: 'Disciplinary Committee (Dr. K. Balaji)',
    issued_date: '2026-09-09 09:15 AM',
    status: 'Pending',
    due_date: '2026-09-16'
  },
  {
    id: 2,
    challan_id: 'MSEC-FN-2026-0890',
    roll_no: '23BME019',
    student_name: 'Rahul V',
    department: 'Mechanical Engineering',
    violations: ['Mobile Phone Usage in Academic Area'],
    base_fine: 500,
    offense_count: '1st Offense (1.0x)',
    total_fine: 500,
    location: 'Central Library Reference Section',
    reported_by: 'Librarian (Mr. P. Sundaram)',
    issued_date: '2026-09-08 02:30 PM',
    status: 'Paid',
    paid_date: '2026-09-09 11:00 AM',
    payment_mode: 'UPI / Online'
  },
  {
    id: 3,
    challan_id: 'MSEC-FN-2026-0889',
    roll_no: '23BIT014',
    student_name: 'Aakash R',
    department: 'Information Technology',
    violations: ['No Helmet / Campus Vehicle Parking Violation'],
    base_fine: 250,
    offense_count: '2nd Offense (1.5x)',
    total_fine: 375,
    location: 'Campus Main Gate Checkpoint',
    reported_by: 'Chief Security Officer',
    issued_date: '2026-09-07 08:35 AM',
    status: 'Paid',
    paid_date: '2026-09-08 10:15 AM',
    payment_mode: 'College Cash Counter'
  }
];

// Optional PostgreSQL setup on Render
let dbPool = null;
let isDbConnected = false;

if (process.env.DATABASE_URL) {
  try {
    const { Pool } = require('pg');
    dbPool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.NODE_ENV === 'production' || process.env.DATABASE_URL.includes('render.com')
        ? { rejectUnauthorized: false }
        : false,
      connectionTimeoutMillis: 5000
    });

    dbPool.query('SELECT NOW()', (err, res) => {
      if (err) {
        console.warn('⚠️ PostgreSQL connection failed, running on in-memory mode:', err.message);
        isDbConnected = false;
      } else {
        isDbConnected = true;
        console.log('✅ Connected to PostgreSQL on Render at:', res.rows[0].now);
        initPostgresTable();
      }
    });
  } catch (err) {
    console.warn('⚠️ pg module load error, using in-memory store:', err.message);
  }
} else {
  console.log('ℹ️ Running in resilient In-Memory mode for Mepco Fine Portal Live Demo.');
}

async function initPostgresTable() {
  if (!dbPool) return;
  try {
    await dbPool.query(`
      CREATE TABLE IF NOT EXISTS fines (
        id SERIAL PRIMARY KEY,
        challan_id VARCHAR(50) UNIQUE NOT NULL,
        roll_no VARCHAR(20) NOT NULL,
        student_name VARCHAR(100) NOT NULL,
        department VARCHAR(100) NOT NULL,
        violations TEXT[] NOT NULL,
        base_fine INT NOT NULL,
        offense_count VARCHAR(30) NOT NULL,
        total_fine INT NOT NULL,
        location VARCHAR(100) NOT NULL,
        reported_by VARCHAR(100) NOT NULL,
        issued_date VARCHAR(50) NOT NULL,
        status VARCHAR(20) DEFAULT 'Pending',
        due_date VARCHAR(20) NOT NULL,
        paid_date VARCHAR(50),
        payment_mode VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    const countRes = await dbPool.query('SELECT COUNT(*) FROM fines');
    if (parseInt(countRes.rows[0].count, 10) === 0) {
      console.log('🌱 Seeding initial fines into PostgreSQL...');
      for (const f of fines) {
        await dbPool.query(
          `INSERT INTO fines (challan_id, roll_no, student_name, department, violations, base_fine, offense_count, total_fine, location, reported_by, issued_date, status, due_date, paid_date, payment_mode)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
           ON CONFLICT (challan_id) DO NOTHING`,
          [f.challan_id, f.roll_no, f.student_name, f.department, f.violations, f.base_fine, f.offense_count, f.total_fine, f.location, f.reported_by, f.issued_date, f.status, f.due_date, f.paid_date || null, f.payment_mode || null]
        );
      }
      console.log('✅ PostgreSQL seeding complete!');
    }
  } catch (err) {
    console.error('Error initializing PostgreSQL schema:', err.message);
  }
}

// REST API Endpoints

// 1. Health & Cloud Status (Proves Render deployment status)
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'mepco-erp-api',
    app: 'Mepco Campus Discipline & Fine Generating Portal',
    platform: 'Render Cloud Deployment Platform',
    environment: process.env.NODE_ENV || 'production',
    region: process.env.RENDER_REGION || 'Oregon (US West)',
    database: isDbConnected ? 'PostgreSQL 18 (mepco-erp-db)' : 'In-Memory Resilient Store',
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString()
  });
});

// 2. Rules & Violation Rates
app.get('/api/rules', (req, res) => {
  res.json(VIOLATION_RULES);
});

// 3. Students list for lookup
app.get('/api/students', (req, res) => {
  const { q } = req.query;
  if (q) {
    const lower = q.toLowerCase();
    const filtered = students.filter(s =>
      s.roll_no.toLowerCase().includes(lower) ||
      s.name.toLowerCase().includes(lower)
    );
    return res.json(filtered);
  }
  res.json(students);
});

// 4. Analytics & Dashboard Statistics
app.get('/api/stats', async (req, res) => {
  try {
    let currentFines = fines;
    if (isDbConnected && dbPool) {
      const dbRes = await dbPool.query('SELECT * FROM fines');
      currentFines = dbRes.rows;
    }

    const totalIssued = currentFines.length;
    let totalFineAmount = 0;
    let collectedAmount = 0;
    let pendingAmount = 0;
    let paidCount = 0;
    let pendingCount = 0;

    currentFines.forEach(f => {
      totalFineAmount += f.total_fine;
      if (f.status === 'Paid') {
        collectedAmount += f.total_fine;
        paidCount++;
      } else {
        pendingAmount += f.total_fine;
        pendingCount++;
      }
    });

    res.json({
      totalIssued,
      totalFineAmount,
      collectedAmount,
      pendingAmount,
      paidCount,
      pendingCount,
      collectionRate: totalFineAmount > 0 ? `${Math.round((collectedAmount / totalFineAmount) * 100)}%` : '0%',
      cloudInfo: {
        provider: 'Render',
        project: 'mepco-college-portal',
        webService: 'mepco-erp-api',
        staticSite: 'mepco-erp',
        dbService: 'mepco-erp-db'
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 5. Get All Fines (with search and status filter)
app.get('/api/fines', async (req, res) => {
  const { q, status } = req.query;
  try {
    if (isDbConnected && dbPool) {
      let query = 'SELECT * FROM fines WHERE 1=1';
      let params = [];
      if (status && status !== 'All') {
        params.push(status);
        query += ` AND status = $${params.length}`;
      }
      if (q) {
        params.push(`%${q}%`);
        query += ` AND (student_name ILIKE $${params.length} OR roll_no ILIKE $${params.length} OR challan_id ILIKE $${params.length})`;
      }
      query += ' ORDER BY id DESC';
      const dbRes = await dbPool.query(query, params);
      return res.json(dbRes.rows);
    }

    let results = fines;
    if (status && status !== 'All') {
      results = results.filter(f => f.status.toLowerCase() === status.toLowerCase());
    }
    if (q) {
      const lower = q.toLowerCase();
      results = results.filter(f =>
        f.student_name.toLowerCase().includes(lower) ||
        f.roll_no.toLowerCase().includes(lower) ||
        f.challan_id.toLowerCase().includes(lower)
      );
    }
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 6. Issue a New Fine (Core feature demonstrating live Cloud DB Write!)
app.post('/api/fines', async (req, res) => {
  const { roll_no, student_name, department, violations, multiplier, location, reported_by } = req.body;

  if (!roll_no || !student_name || !violations || violations.length === 0) {
    return res.status(400).json({ error: 'Student details and at least one violation are required.' });
  }

  // Calculate base fine from selected violations
  let base_fine = 0;
  violations.forEach(vName => {
    const rule = VIOLATION_RULES.find(r => r.name === vName);
    if (rule) base_fine += rule.fine;
  });

  const mult = parseFloat(multiplier) || 1.0;
  const total_fine = Math.round(base_fine * mult);
  const offenseLabel = mult === 1.0 ? '1st Offense (1.0x)' : mult === 1.5 ? '2nd Offense (1.5x)' : 'Repeat Offense (2.0x)';

  const now = new Date();
  const dateStr = now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ' ' +
                  now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

  // Due date: 7 days from now
  const due = new Date();
  due.setDate(due.getDate() + 7);
  const dueStr = due.toISOString().split('T')[0];

  const serial = Math.floor(1000 + Math.random() * 9000);
  const challan_id = `MSEC-FN-${now.getFullYear()}-${serial}`;

  const newFine = {
    challan_id,
    roll_no: roll_no.trim().toUpperCase(),
    student_name: student_name.trim(),
    department: department || 'Computer Science & Engineering',
    violations,
    base_fine,
    offense_count: offenseLabel,
    total_fine,
    location: location || 'Campus Main Block',
    reported_by: reported_by || 'Disciplinary Committee Member',
    issued_date: dateStr,
    status: 'Pending',
    due_date: dueStr
  };

  try {
    if (isDbConnected && dbPool) {
      const insertRes = await dbPool.query(
        `INSERT INTO fines (challan_id, roll_no, student_name, department, violations, base_fine, offense_count, total_fine, location, reported_by, issued_date, status, due_date)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
         RETURNING *`,
        [newFine.challan_id, newFine.roll_no, newFine.student_name, newFine.department, newFine.violations, newFine.base_fine, newFine.offense_count, newFine.total_fine, newFine.location, newFine.reported_by, newFine.issued_date, newFine.status, newFine.due_date]
      );
      return res.status(201).json({
        message: 'Fine Challan generated and stored in Render PostgreSQL!',
        fine: insertRes.rows[0],
        source: 'Render PostgreSQL 18'
      });
    }

    newFine.id = fines.length + 1;
    fines.unshift(newFine);
    res.status(201).json({
      message: 'Fine Challan generated successfully (In-Memory)!',
      fine: newFine,
      source: 'In-Memory Store'
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 7. Mark Fine as Paid
app.patch('/api/fines/:id/pay', async (req, res) => {
  const { id } = req.params;
  const { payment_mode } = req.body;
  const payDate = new Date().toLocaleDateString('en-GB') + ' ' + new Date().toLocaleTimeString('en-US');

  try {
    if (isDbConnected && dbPool) {
      const updateRes = await dbPool.query(
        `UPDATE fines SET status = 'Paid', paid_date = $1, payment_mode = $2 WHERE id = $3 RETURNING *`,
        [payDate, payment_mode || 'Online UPI', id]
      );
      return res.json({ message: 'Payment recorded in PostgreSQL!', fine: updateRes.rows[0] });
    }

    const fine = fines.find(f => f.id === parseInt(id, 10));
    if (!fine) return res.status(404).json({ error: 'Challan not found' });

    fine.status = 'Paid';
    fine.paid_date = payDate;
    fine.payment_mode = payment_mode || 'Online UPI';
    res.json({ message: 'Payment recorded successfully!', fine });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Fallback for SPA routing
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`===========================================================`);
  console.log(`🚀 Mepco Fine Generating Portal is LIVE on port: ${PORT}`);
  console.log(`🌐 Local URL: http://localhost:${PORT}`);
  console.log(`☁️ Cloud Deployment Platform: Render (mepco-college-portal)`);
  console.log(`===========================================================`);
});
