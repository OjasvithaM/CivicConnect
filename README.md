# AI CivicSense: Community Issue Intelligence, Verified Resolution & Civic Memory Platform

An Explainable AI-Powered Community Issue Intelligence, Verified Resolution, and Prevention Platform engineered as a third-semester Computer Science Engineering societal impact project.

---

## 1. Project Overview & The 4 Core Questions

Traditional civic grievance portals act as passive ticketing systems: complaints are submitted, often closed with superficial patches, and promptly reopen upon the next rain or heavy traffic load.

**AI CivicSense** transforms this workflow by answering four fundamental questions:
1. **What is the problem?** Real-time baseline NLP classifier identifies the category (potholes, garbage, drainage, streetlights, water leaks, infrastructure) with confidence scoring and extracted keywords.
2. **Where is it and how urgent is it?** Leaflet OpenStreetMap geocoding combined with an **Explainable Priority Engine (0–100)** factoring public safety risk, severity, community upvotes, aging time, recurrence history, and facility proximity.
3. **Was the problem actually resolved?** **Proof of Resolution Lifecycle**: Field workers must submit timestamped completion "After" photos and technical notes before a case enters *Awaiting Verification*. Citizens inspect before/after photos side-by-side to either **Confirm (5★)** or **Dispute & Reopen**.
4. **Has it returned, and what follow-up could prevent recurrence?** **Civic Memory**: Remembers a location’s defect history across time, computes a quantitative **Recurrence Score**, and outputs root-cause **Municipal Engineering Prevention Recommendations**.

---

## 2. Project Architecture Diagram

```
+-----------------------------------------------------------------------------------+
|                                 USER LAYER                                        |
|   Citizen (Priya Sharma)   |   Admin (Comm. K. Rao)   |   Worker (Ramesh Kumar)   |
|   Bilingual: English & Kannada (ಕನ್ನಡ) • Speech Dictation • Mobile Responsive     |
+------------------------------------------+----------------------------------------+
                                           |
                                           v
+-----------------------------------------------------------------------------------+
|                        FRONTEND / CLIENT APPLICATION                              |
|   - Interactive Leaflet OpenStreetMap (Pins, Density Heatmaps, Filters)          |
|   - Smart Reporting Form (Real-time Priority & Civic Memory Warnings)            |
|   - Proof of Resolution Viewer (Side-by-Side Photographic Audit)                 |
|   - Operations Queue (Assignments, Priority Overrides, Duplicate Merging)        |
+------------------------------------------+----------------------------------------+
                                           |
                                           v
+-----------------------------------------------------------------------------------+
|                       CIVIC INTELLIGENCE ENGINE                                   |
|   - Explainable Priority Score (0-100) = Safety + Severity + Support + Aging ...  |
|   - Spatial Recurrence Detector: Haversine(<150m) + Jaccard Text Sim + Lifecycle  |
|   - Location Recurrence Score = min(100, (Incidents*16) + (Reopens*24) + ...)     |
|   - Prevention Directives (e.g. Sub-base Compaction, Drainage Gradient Tuning)    |
+------------------------------------------+----------------------------------------+
                                           |
                                           v
+-----------------------------------------------------------------------------------+
|                          PERSISTENT DATA LAYER                                    |
|   - SQLite Relational Schema / In-Browser Synchronized Storage                    |
|   - Relational Tables: users, departments, reports, report_media, audit_logs      |
|   - Immutable State Transition Audit Trails & CSV/JSON Data Export               |
+-----------------------------------------------------------------------------------+
```

---

## 3. Database Schema Explanation

| Table | Description | Key Fields |
| :--- | :--- | :--- |
| **`users`** | Role-Based Access Control (RBAC) | `id`, `name`, `email`, `role` (`citizen`, `admin`, `worker`), `department`, `ward` |
| **`departments`** | Municipal Engineering Divisions | `id`, `name`, `code` (`BBMP-RIQC`, `BBMP-SWD`, `BBMP-SWM`), `lead_worker_name` |
| **`reports`** | Primary Incident Records | `id`, `case_id`, `title`, `description`, `category`, `status`, `priority_score`, `priority_band`, `latitude`, `longitude`, `address`, `deadline`, `support_votes`, `reopened_count` |
| **`report_media`** | Photographic Proof Evidence | `id`, `report_id`, `before_photo_url`, `after_photo_url`, `after_photo_submitted_at`, `worker_notes` |
| **`verification_records`** | Citizen Sign-off Audit | `id`, `report_id`, `status` (`verified_resolved`, `disputed`), `verified_by`, `rating` (1-5★), `feedback` |
| **`audit_logs`** | Immutable Accountability Log | `id`, `report_id`, `timestamp`, `actor_role`, `actor_name`, `action`, `previous_state`, `new_state`, `notes` |

---

## 4. Pre-configured Demonstration Accounts

For college viva evaluation and live demonstration, switch roles anytime from the top navigation bar:

1. **Citizen Persona:**
   - **Name:** Priya Sharma
   - **Email:** `priya.sharma@example.com`
   - **Ward:** Ward 112 (Indiranagar / Domlur)
   - **Capabilities:** Submit reports, track cases by Case ID, upvote community issues, review before/after photos, confirm resolution with star ratings or dispute incomplete work.

2. **Administrator Persona:**
   - **Name:** Commissioner K. Rao
   - **Email:** `admin.bbmp@civicsense.gov.in`
   - **Department:** Central Municipal Operations
   - **Capabilities:** Triage priority queue, assign field workers with SLA deadlines, perform justified priority overrides, merge duplicate complaints, export audit data.

3. **Field Worker Persona:**
   - **Name:** Ramesh Kumar
   - **Email:** `ramesh.works@bbmp.gov.in`
   - **Department:** Major Road Infrastructure & Asphalt Division
   - **Capabilities:** View assigned tasks, mark progress (*In Progress*), upload completion *After* photos with technical engineering notes.

---

## 5. College Viva Demonstration Script (2 Minutes)

- **0:00 - 0:25:** Open **AI CivicSense**. Explain the 4 core questions and show the live database metrics (Total cases, verified resolution rate, repeat-issue rate formula).
- **0:25 - 0:50:** Select **Report Issue** as Citizen *Priya Sharma*. Enter *"Deep pothole on 100ft road"*. Point out the AI Baseline Classifier detecting "pothole" with 90%+ confidence and the **Civic Memory Alert** warning that 2 prior incidents already occurred at this GPS coordinate.
- **0:50 - 1:15:** Switch to Administrator *Commissioner K. Rao*. Open **Admin Dashboard**. Show the **Explainable Priority** breakdown (88/100 [CRITICAL]). Assign the case to *Ramesh Kumar* with a 48-hour deadline.
- **1:15 - 1:40:** Switch to Field Worker *Ramesh Kumar*. Open **Worker Dashboard**. Click *Submit After-Photo Proof*, select the restored hot-mix asphalt image, and submit repair notes.
- **1:40 - 2:00:** Return to Citizen view. Open **Track Case** (`CS-2026-BLR-0102`). Inspect the side-by-side Before/After comparison and click **Confirm Resolution (5★)**. Conclude by opening **Civic Memory** to demonstrate the 84/100 recurrence score and structural sub-base prevention recommendation.

---

## 6. How to Run Locally

### Option A: Interactive Web Application (Vite + React + Tailwind)
```bash
# 1. Install dependencies
npm install

# 2. Run unit tests (7/7 tests)
npx --yes tsx --test src/utils/civic-algorithms.test.ts

# 3. Launch the development server
npm run dev
# The app is available at http://localhost:3000
```

### Option B: Python Flask + SQLite Backend
```bash
cd backend

# 1. Create and activate a virtual environment
python3 -m venv venv
source venv/bin/activate

# 2. Install dependencies
pip install -r requirements.txt

# 3. Initialize SQLite database & seed demo cases
python init_db.py
python seed_data.py

# 4. Launch Flask API server
python app.py
# Running on http://127.0.0.1:5000
```
