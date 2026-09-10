-- ==========================================================
-- MEPCO SCHLENK ENGINEERING COLLEGE (AUTONOMOUS)
-- Campus Discipline & Electronic Fine Management System
-- Database Schema for PostgreSQL 18 on Render
-- Project: mepco-college-portal | Database: mepco-erp-db
-- Presenters: Oviya B (23BCS020) & Varshini CV (23BCS032)
-- ==========================================================

DROP TABLE IF EXISTS fines CASCADE;
DROP TABLE IF EXISTS students CASCADE;

-- 1. Students Directory Table
CREATE TABLE students (
    id SERIAL PRIMARY KEY,
    roll_no VARCHAR(20) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    department VARCHAR(100) NOT NULL,
    year VARCHAR(20) NOT NULL,
    semester VARCHAR(10) NOT NULL,
    phone VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO students (roll_no, name, department, year, semester, phone)
VALUES
('23BCS020', 'Oviya B', 'Computer Science & Engineering', 'III Year', 'VI', '98401XXXXX'),
('23BCS032', 'Varshini CV', 'Computer Science & Engineering', 'III Year', 'VI', '98402XXXXX'),
('23BCS005', 'Ananya S', 'Computer Science & Engineering', 'III Year', 'VI', '98403XXXXX'),
('23BCS012', 'Dharun Kumar R', 'Computer Science & Engineering', 'III Year', 'VI', '98404XXXXX'),
('23BCS045', 'Manojit P', 'Computer Science & Engineering', 'III Year', 'VI', '98405XXXXX'),
('23BCS058', 'Sanjay Krishnan M', 'Computer Science & Engineering', 'III Year', 'VI', '98406XXXXX'),
('23BIT014', 'Aakash R', 'Information Technology', 'III Year', 'VI', '98407XXXXX'),
('23BEC029', 'Kavitha M', 'Electronics & Communication', 'III Year', 'VI', '98408XXXXX'),
('23BME019', 'Rahul V', 'Mechanical Engineering', 'III Year', 'VI', '98409XXXXX');

-- 2. Disciplinary Fine Challan Table
CREATE TABLE fines (
    id SERIAL PRIMARY KEY,
    challan_id VARCHAR(50) UNIQUE NOT NULL,
    roll_no VARCHAR(20) REFERENCES students(roll_no),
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

-- 3. Seed Initial Disciplinary Challans
INSERT INTO fines (challan_id, roll_no, student_name, department, violations, base_fine, offense_count, total_fine, location, reported_by, issued_date, status, due_date, paid_date, payment_mode)
VALUES
('MSEC-FN-2026-0891', '23BCS058', 'Sanjay Krishnan M', 'Computer Science & Engineering', ARRAY['Improper Footwear / Not Wearing Formal Shoes', 'No ID Card / ID Card Not Displayed'], 250, '1st Offense (1.0x)', 250, 'Main Academic Block (Corridor)', 'Disciplinary Committee (Dr. K. Balaji)', '09 Sep 2026 09:15 AM', 'Pending', '2026-09-16', NULL, NULL),
('MSEC-FN-2026-0890', '23BME019', 'Rahul V', 'Mechanical Engineering', ARRAY['Mobile Phone Usage in Academic Area'], 500, '1st Offense (1.0x)', 500, 'Central Library Reference Section', 'Librarian (Mr. P. Sundaram)', '08 Sep 2026 02:30 PM', 'Paid', '2026-09-15', '09 Sep 2026 11:00 AM', 'UPI / Online'),
('MSEC-FN-2026-0889', '23BIT014', 'Aakash R', 'Information Technology', ARRAY['No Helmet / Campus Vehicle Parking Violation'], 250, '2nd Offense (1.5x)', 375, 'Campus Main Gate Checkpoint', 'Chief Security Officer', '07 Sep 2026 08:35 AM', 'Paid', '2026-09-14', '08 Sep 2026 10:15 AM', 'College Cash Counter');

-- Sample Query to check total pending fines
SELECT 
    COUNT(*) as pending_count, 
    SUM(total_fine) as total_pending_rupees 
FROM fines 
WHERE status = 'Pending';
