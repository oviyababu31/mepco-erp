# 🏛️ Mepco Campus Discipline & Fine Generating Portal (MEPCO-FINE-PAY)

A full-stack, cloud-native Campus Discipline & Automated Fine Management System for **Mepco Schlenk Engineering College (Autonomous)**, deployed on [Render](https://render.com).

**Presented by:**
- **Oviya B** (Roll No: `23BCS020`)
- **Varshini CV** (Roll No: `23BCS032`)  
*Department of Computer Science & Engineering, Mepco Schlenk Engineering College*

---

## ⚖️ Campus Fine Tariff & Rule Engine

The portal calculates penalties in real-time based on college disciplinary guidelines:

| Code | Violation Description | Fine (₹) | Category |
| :--- | :--- | :--- | :--- |
| `V-01` | **No ID Card / ID Card Not Displayed** | **₹100** | Identification |
| `V-02` | **Improper Footwear / Not Wearing Formal Shoes** | **₹150** | Dress Code |
| `V-03` | **Mobile Phone Usage in Academic Area** | **₹500** | Discipline & Ethics |
| `V-04` | **Dress Code Violation (Un-tucked / Informal)** | **₹100** | Dress Code |
| `V-05` | **Late Entry to Campus / Class (After 8:40 AM)** | **₹100** | Punctuality |
| `V-06` | **Lab Uniform / Safety Coat Missing** | **₹100** | Lab Safety |
| `V-07` | **No Helmet / Campus Vehicle Parking Violation** | **₹250** | Traffic Safety |
| `V-08` | **Loitering in Corridors During Class Hours** | **₹100** | Discipline |

* **Offense Severity Multipliers:**
  - 1st Warning / 1st Offense: `1.0x`
  - 2nd Repeat Offense: `1.5x`
  - 3rd+ Habitual Offense: `2.0x` (Double Fine)

---

## 🏗️ 3-Tier Cloud Architecture on Render

```
                                  ┌───────────────────────────────┐
                                  │      CLIENTS / AUDIENCE       │
                                  └───────────────┬───────────────┘
                                                  │ HTTPS / TLS
                                                  ▼
                                  ┌───────────────────────────────┐
                                  │    TIER 2: STATIC SITE CDN    │
                                  │       Service: mepco-erp      │
                                  │   (React / HTML5 Fine UI)     │
                                  └───────────────┬───────────────┘
                                                  │ REST API Calls
                                                  ▼
                                  ┌───────────────────────────────┐
                                  │    TIER 3: WEB SERVICE API    │
                                  │     Service: mepco-erp-api    │
                                  │   (Node.js + Express Server)  │
                                  └───────────────┬───────────────┘
                                                  │ WireGuard Private Mesh
                                                  ▼
                                  ┌───────────────────────────────┐
                                  │  TIER 4: MANAGED DATABASE     │
                                  │     Database: mepco-erp-db    │
                                  │   (Render PostgreSQL 18)      │
                                  └───────────────────────────────┘
```

---

## 🚀 Quick Start (Run Locally)

```bash
# 1. Navigate to project
cd C:\Users\oviya\.gemini\antigravity\scratch\mepco-erp

# 2. Run backend server
node server.js
```
Open **`http://localhost:5000`** in your browser.  
*(Or simply open `public/index.html` directly in any web browser without server setup!)*

---

## 🌟 Key Features for Your Live Demo:

1. **⚡ Fine Calculator & Challan Generator:** Select student (`Oviya B`, `Varshini CV`, etc.), check violations (ID Card, Shoes, Mobile Phone), watch the fine sum up live, and click **"Generate Official Fine Challan"**.
2. **🧾 Printable Challan Preview Modal:** Displays a formal Mepco receipt with Challan No, barcode simulation, itemized fine table, college stamp, and UPI QR code simulator!
3. **📊 Discipline Analytics Dashboard:** Metrics showing total fines issued, collected (₹), pending clearance, and top violation percentages.
4. **🔍 Student Hall Ticket Clearance Checker:** Enter Roll Number to check if unpaid fines block semester hall ticket generation.
5. **🚀 Render Multi-Tier Inspector:** Live ping test against `/api/health` measuring response latency (ms) and database status on Render!
