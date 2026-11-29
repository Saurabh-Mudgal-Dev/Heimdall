# Heimdall — Digital Evidence & Case Management System

**Web Development 3 — Capstone Project**

| Field | Details |
|---|---|
| **Project Name** | Heimdall (Digital Forensics Vault) |
| **Student Name** | Saurabh |
| **Roll No.** | 2501010045 |
| **Stack** | MongoDB · Express.js · React (TypeScript) · Node.js · Socket.IO |

---

## A. Problem Statement

Law enforcement agencies, cybercrime units, and forensic laboratories handle large volumes of sensitive digital evidence across multiple departments. Traditional fragmented workflows—spreadsheets, shared drives, and unlinked messaging tools—create severe operational risks:

- **Broken Chain of Custody:** Lack of an immutable record tracking who ingested, transferred, analyzed, or sealed an artifact compromises admissibility in court.
- **Evidence Tampering Risk:** Without cryptographic hash verification (`SHA-256` / `MD5`) and confidence scoring at intake and analysis stages, unauthorized modifications go undetected.
- **Weak Access Controls:** Shared folders fail to enforce strict separation of duties between investigators, forensic analysts, prosecutors, and system administrators.
- **Delayed Inter-Department Coordination:** Siloed communication slows down warrant approvals, forensic anomaly alerts, and prosecutorial case reviews.

### Target Users & Real-World Use Case
Heimdall is built for **law enforcement divisions, forensic labs, and prosecutorial offices** managing cybercrime, fraud, narcotics, and homicide investigations. An investigator logs a new digital artifact, a forensic analyst verifies its integrity and submits a lab report, a prosecutor reviews the dossier and authorizes warrants, and a super admin oversees user clearance and immutable audit logs—all synchronized in real time.

---

## B. Solution & Technology Stack

**Heimdall** is a full-stack, role-based Digital Evidence & Case Management System designed around a high-density **"Digital Forensics Vault"** command-center interface.

### Key Implemented Features
- **Authentication & Token Lifecycle:** Registration and login secured with `bcrypt` password hashing, short-lived JWT access tokens (`15m`), and persisted JWT refresh tokens (`7d`) with automatic client-side Axios refresh interception.
- **4-Role RBAC & Protected Routes:** Express middleware chaining (`auth -> authorize(...roles) -> validate(schema) -> controller`) on the backend paired with `ProtectedRoute` and `RoleGuard` on the frontend.
- **Case & Evidence Management:** Auto-generated sequential IDs (`CASE-YYYY-NNNN`, `EV-NNNN`), simulated `SHA-256` and `MD5` hash computation, hex/binary byte-stream inspection, and status transition validation.
- **Tamper-Proof Chain of Custody:** Automatic `"ingested"` record on evidence creation, role-restricted custody actions (`transfer`, `analyze`, `verify`, `review`, `seal`), and immutable sealing lock.
- **Forensic Reports & Judicial Warrants:** Dynamic anomaly tracking (`low`–`critical`), confidence scoring (`0.00–1.00`), draft/submitted workflows, and prosecutor approval/denial queues.
- **EventEmitter Audit Logging:** Custom `AuditEmitter` (`events.EventEmitter`) records immutable `AuditLog` entries on every authentication and CRUD mutation.
- **Real-Time Socket.IO Collaboration:** Authenticated WebSocket rooms (`user-{id}`, `dept-{code}`, `case-{id}`) powering a live Activity Stream, personal notifications, toast alerts, typing indicators, and inter-department encrypted chat.
- **MongoDB Aggregation Analytics:** Role-specific dashboards powered by `$match`, `$group`, `$lookup`, `$unwind`, `$project`, and `$sort` pipelines alongside indexed collections.

### Database Choice (NoSQL vs. SQL)
Heimdall uses **MongoDB (NoSQL)** instead of a relational SQL database because digital evidence metadata, dynamic forensic anomaly lists, embedded custody entries, and flexible audit payloads vary across artifact types (`document`, `image`, `binary`, `article`, etc.). Mongoose ODM provides strict schema validation, enum enforcement, and `ObjectId` relationships where structure is critical (`User`, `Department`, `Case`, `Evidence`, `ChainOfCustody`, `ForensicReport`, `WarrantRequest`, `ChatMessage`, `AuditLog`).

### Technology Stack

| Layer | Technology / Library | Purpose in Heimdall |
|---|---|---|
| **Runtime** | Node.js | Executes server, reads `process.env` / `process.pid`, handles process exceptions, runs CLI seed script |
| **Web Framework** | Express.js | MVC routing, REST APIs, JSON parsing, CORS, chained middleware, global error handling |
| **Database & ODM** | MongoDB + Mongoose | Document storage, schema validation, relationships (`ref` + `populate`), indexing, aggregation pipelines |
| **Security** | `bcrypt`, `jsonwebtoken` | Salted password hashing (`pre('save')` hook) and access/refresh JWT authentication |
| **Real-Time** | Socket.IO & `socket.io-client` | Duplex WebSockets for live activity feeds, notifications, typing indicators, and case/dept chat rooms |
| **Events & Crypto** | Node `events` (`EventEmitter`), `crypto` | Decoupled immutable `AuditLog` persistence and `SHA-256` / `MD5` digest generation |
| **Config** | `dotenv` | Environment variable management (`PORT`, `MONGO_URI`, JWT secrets, `CLIENT_URL`) |
| **Frontend** | React 18, TypeScript, Vite | Strictly typed component architecture, role-specific command grids, fast dev/production bundling |
| **Styling & Icons** | Tailwind CSS v4, Lucide React | Vault dark + terminal green theme, scanlines, corner brackets, tactical icons |
| **Routing & HTTP** | React Router v6, Axios, React Hot Toast | Protected/role-guarded routes, automatic token refresh interceptors, real-time toast alerts |

---

## C. How to Run the Application

### 1. Prerequisites
- **Node.js** v18+ and **npm**
- **MongoDB Atlas** cluster URI (or local MongoDB instance)
- **Git**

### 2. Clone the Repository
```bash
git clone <your-repository-url>
cd webdev3_capstone
```

### 3. Install Dependencies
```bash
# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

### 4. Configure Environment Variables
Create `server/.env` from the provided `server/.env.example`:
```env
PORT=5000
NODE_ENV=development

MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/?appName=Cluster0

JWT_ACCESS_SECRET=replace_with_strong_access_secret
JWT_REFRESH_SECRET=replace_with_strong_refresh_secret
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d

CLIENT_URL=http://localhost:5173
```
*(The server connects to the `heimdall` database automatically via `dbName: 'heimdall'` in `server/src/config/db.js`.)*

### 5. Seed the Database
Populate sample departments, users, cases, evidence, custody chains, forensic reports, warrants, and chat messages:
```bash
cd server
npm run seed
```

#### Seeded Operator Credentials

| Role | Email | Password | Badge ID |
|---|---|---|---|
| **Super Admin** | `admin@heimdall.gov` | `admin123` | `SA-001` |
| **Investigator** | `inv1@heimdall.gov` | `password123` | `INV-2026-001` |
| **Investigator** | `inv2@heimdall.gov` | `password123` | `INV-2026-002` |
| **Prosecutor** | `pros@heimdall.gov` | `password123` | `PROS-2026-001` |
| **Forensic Analyst** | `analyst1@heimdall.gov` | `password123` | `ANA-2026-001` |
| **Forensic Analyst** | `analyst2@heimdall.gov` | `password123` | `ANA-2026-002` |

### 6. Start Backend and Frontend
Open two terminals:

**Terminal 1 — Backend API + Socket.IO Server:**
```bash
cd server
npm run dev
```

**Terminal 2 — Frontend React Client:**
```bash
cd client
npm run dev
```

### 7. Application Access URLs
- **Frontend App:** `http://localhost:5173`
- **Backend API Base:** `http://localhost:5000/api`
- **Health Check:** `http://localhost:5000/api/health`

---

## D. Actors / User Roles

| Actor | Responsibilities | Permissions |
|---|---|---|
| **Super Admin** (`super_admin`) | System governance, division administration, RBAC oversight, and audit monitoring | Manage all users (role, clearance level, department, active status); create/update/deactivate departments; view all cases, warrants, reports, and immutable audit logs; seal custody chains; access system aggregation metrics |
| **Investigator** (`investigator`) | Opens investigations, ingests digital artifacts, maintains field custody transfers, and requests warrants | Create/update/archive cases; ingest and update evidence metadata; record `transfer` custody actions; submit warrant requests; participate in case/department chat |
| **Prosecutor** (`prosecutor`) | Reviews assigned case dossiers, evaluates warrant requests, annotates evidence, and approves forensic findings | View assigned cases and transition case statuses; add legal annotations to evidence; approve/deny pending warrants; review/approve forensic reports; record `review` custody actions |
| **Forensic Analyst** (`forensic_analyst`) | Performs cryptographic and byte-level inspection, verifies authenticity, flags tampering, and authors lab reports | View evidence queue; analyze and update evidence status/confidence; flag anomalies; create/edit/submit forensic reports; record `analyze` and `verify` custody actions |

---

## E. Actor-Wise API Documentation

> **Authentication Header:** All protected endpoints require `Authorization: Bearer <accessToken>`.

---

### 1. Public / Authentication

| Method | Endpoint | Purpose | Auth / RBAC | Body / Params |
|---|---|---|---|---|
| `POST` | `/api/auth/register` | Register a new operator account | Public (`validate(schemas.register)`) | `{ name, email, password, role?, department?, badgeNumber?, clearanceLevel? }` |
| `POST` | `/api/auth/login` | Authenticate operator and issue JWT pair | Public (`validate(schemas.login)`) | `{ email, password }` |
| `POST` | `/api/auth/refresh` | Exchange refresh token for new access token | Refresh Token | `{ refreshToken }` |
| `POST` | `/api/auth/logout` | Revoke refresh token and log out | `auth` | — |

#### Example Request — `POST /api/auth/login`
```json
{
  "email": "inv1@heimdall.gov",
  "password": "password123"
}
```

#### Example Response
```json
{
  "success": true,
  "message": "Authentication successful",
  "data": {
    "user": {
      "_id": "674a1c9f8b23d10012a4b001",
      "name": "Agent Smith",
      "email": "inv1@heimdall.gov",
      "role": "investigator",
      "department": {
        "_id": "674a1c9f8b23d10012a4a001",
        "name": "Cybercrime Division",
        "code": "CYBER"
      },
      "badgeNumber": "INV-2026-001",
      "clearanceLevel": 3,
      "isActive": true
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

---

### 2. Actor: Super Admin

| Method | Endpoint | Purpose | Auth / RBAC | Body / Params |
|---|---|---|---|---|
| `GET` | `/api/users` | List users with search, role & pagination | `auth` + `super_admin` | Query: `role`, `search`, `isActive`, `page`, `limit` |
| `GET` | `/api/users/:id` | Get single user details | `auth` + `super_admin` | Param: `id` |
| `PUT` | `/api/users/:id` | Update role, clearance, department, or status | `auth` + `super_admin` | `{ name?, email?, role?, clearanceLevel?, department?, isActive?, badgeNumber? }` |
| `DELETE` | `/api/users/:id` | Soft-deactivate user account | `auth` + `super_admin` | Param: `id` |
| `POST` | `/api/departments` | Create a new department | `auth` + `super_admin` | `{ name, code, description?, head? }` |
| `PUT` | `/api/departments/:id` | Update department details | `auth` + `super_admin` | `{ name?, code?, description?, head?, status? }` |
| `DELETE` | `/api/departments/:id` | Deactivate a department | `auth` + `super_admin` | Param: `id` |
| `GET` | `/api/audit-logs` | View paginated immutable audit logs | `auth` + `super_admin` | Query: `action`, `entity`, `performedBy`, `startDate`, `endDate`, `page`, `limit` |
| `GET` | `/api/audit-logs/entity/:entityId` | View audit trail for a specific entity | `auth` + `super_admin` | Param: `entityId`, Query: `limit` |
| `GET` | `/api/dashboard/admin` | System-wide aggregation metrics | `auth` + `super_admin` | — |

#### Example Request — `POST /api/departments`
```json
{
  "name": "Digital Forensics Unit",
  "code": "DFU",
  "description": "Mobile device extraction and cryptographic verification"
}
```

#### Example Response
```json
{
  "success": true,
  "message": "Department created",
  "data": {
    "_id": "674a22108b23d10012a4a010",
    "name": "Digital Forensics Unit",
    "code": "DFU",
    "description": "Mobile device extraction and cryptographic verification",
    "status": "active"
  }
}
```

---

### 3. Actor: Investigator

| Method | Endpoint | Purpose | Auth / RBAC | Body / Params |
|---|---|---|---|---|
| `POST` | `/api/cases` | Create a new investigation case | `auth` + `investigator` + `validate` | `{ title, description, category, priority?, department, assignedInvestigators?, assignedProsecutor?, notes? }` |
| `GET` | `/api/cases` | List accessible cases (filtered & paginated) | `auth` | Query: `status`, `priority`, `category`, `department`, `search`, `page`, `limit` |
| `GET` | `/api/cases/:id` | View full case dossier & linked evidence | `auth` | Param: `id` |
| `PUT` | `/api/cases/:id` | Update case details | `auth` + `investigator` / `super_admin` | `{ title?, description?, category?, priority?, department?, assignedInvestigators?, assignedProsecutor?, notes? }` |
| `DELETE` | `/api/cases/:id` | Archive a case (soft delete) | `auth` + `investigator` / `super_admin` | Param: `id` |
| `POST` | `/api/evidence` | Ingest digital evidence (auto-hashes & starts custody) | `auth` + `investigator` + `validate` | `{ type, title, source, caseId, description?, content?, tags?, metadata? }` |
| `PUT` | `/api/evidence/:id` | Update evidence metadata | `auth` + `investigator` / `forensic_analyst` | `{ title?, description?, tags?, content?, metadata? }` |
| `POST` | `/api/warrants` | Submit a judicial warrant request | `auth` + `investigator` + `validate` | `{ caseId, type, justification, targetDescription, urgency? }` |
| `GET` | `/api/dashboard/investigator` | Investigator command dashboard stats | `auth` + `investigator` | — |

#### Example Request — `POST /api/evidence`
```json
{
  "type": "article",
  "title": "Suspect Communication Logs",
  "description": "Extracted encrypted chat transcript from workstation",
  "source": "manual_upload",
  "caseId": "674a1d508b23d10012a4c001",
  "content": "2026-11-29T14:02:11Z HANDOFF CONFIRMED KEY=0x9F3A",
  "tags": ["communication", "encrypted", "priority"]
}
```

#### Example Response
```json
{
  "success": true,
  "message": "Evidence created",
  "data": {
    "_id": "674a1e108b23d10012a4d005",
    "evidenceId": "EV-7009",
    "type": "article",
    "title": "Suspect Communication Logs",
    "source": "manual_upload",
    "sha256Hash": "a9f3e2b1f6d72c4e91e8d0c1a3f22b98e1204c33a10d7c4e9f0123456789abcd",
    "md5Hash": "5f4dcc3b5aa765d61d8327deb882cf99",
    "fileSize": "24.1 KB",
    "mimeType": "text/html",
    "status": "ingested"
  }
}
```

---

### 4. Actor: Prosecutor

| Method | Endpoint | Purpose | Auth / RBAC | Body / Params |
|---|---|---|---|---|
| `GET` | `/api/cases` | View assigned cases | `auth` | Query: `status`, `priority`, `search`, `page`, `limit` |
| `PUT` | `/api/cases/:id/status` | Transition case status (`open` → `under_investigation` → `pending_review` → `closed`) | `auth` + `prosecutor` / `super_admin` | `{ status }` |
| `POST` | `/api/evidence/:id/annotations` | Add legal annotation to an evidence artifact | `auth` + `prosecutor` | `{ text }` |
| `GET` | `/api/warrants` | View pending warrant requests for review | `auth` | Query: `status`, `type`, `urgency`, `case`, `page`, `limit` |
| `PUT` | `/api/warrants/:id/review` | Approve or deny a warrant request | `auth` + `prosecutor` / `super_admin` | `{ status: "approved" | "denied", reviewNotes?, validUntil? }` |
| `GET` | `/api/forensic-reports` | View submitted/reviewed forensic reports | `auth` | Query: `status`, `conclusion`, `evidence`, `case`, `search`, `page`, `limit` |
| `PUT` | `/api/forensic-reports/:id/review` | Mark forensic report as `reviewed` or `approved` | `auth` + `prosecutor` / `super_admin` | `{ status: "reviewed" | "approved", reviewNotes? }` |
| `GET` | `/api/dashboard/prosecutor` | Prosecutor review metrics | `auth` + `prosecutor` | — |

#### Example Request — `PUT /api/warrants/674a1f208b23d10012a4e001/review`
```json
{
  "status": "approved",
  "reviewNotes": "Probable cause established for cloud archive seizure."
}
```

#### Example Response
```json
{
  "success": true,
  "message": "Warrant approved",
  "data": {
    "_id": "674a1f208b23d10012a4e001",
    "requestId": "WR-2026-0001",
    "status": "approved",
    "reviewNotes": "Probable cause established for cloud archive seizure.",
    "validUntil": "2026-12-30T00:58:00.000Z"
  }
}
```

---

### 5. Actor: Forensic Analyst

| Method | Endpoint | Purpose | Auth / RBAC | Body / Params |
|---|---|---|---|---|
| `GET` | `/api/evidence` | Browse evidence queue & filter by status/type | `auth` | Query: `status`, `type`, `source`, `case`, `search`, `page`, `limit` |
| `GET` | `/api/evidence/:id` | Inspect full artifact metadata, payload, and annotations | `auth` | Param: `id` |
| `PUT` | `/api/evidence/:id/analyze` | Update verification status and confidence score | `auth` + `forensic_analyst` | `{ status?: "under_review" | "verified" | "flagged" | "rejected", confidence?: 0..1 }` |
| `POST` | `/api/evidence/:id/flag` | Flag an artifact for suspected tampering | `auth` + `forensic_analyst` | `{ note? }` |
| `POST` | `/api/forensic-reports` | Create and submit a forensic lab report | `auth` + `forensic_analyst` + `validate` | `{ evidenceId, caseId?, findings, methodology?, conclusion, confidence, anomalies?, status? }` |
| `PUT` | `/api/forensic-reports/:id` | Update a draft report before final review | `auth` + `forensic_analyst` | `{ findings?, methodology?, conclusion?, confidence?, anomalies?, status? }` |
| `GET` | `/api/dashboard/analyst` | Forensic analyst workload & anomaly stats | `auth` + `forensic_analyst` | — |

#### Example Request — `POST /api/forensic-reports`
```json
{
  "evidenceId": "674a1e108b23d10012a4d005",
  "findings": "Metadata creation timestamp precedes filesystem allocation by 4 hours.",
  "methodology": "SHA-256 verification and EXIF/timestamp cross-check",
  "conclusion": "tampered",
  "confidence": 0.89,
  "anomalies": [
    {
      "description": "Inconsistent header creation timestamp",
      "severity": "high"
    }
  ],
  "status": "submitted"
}
```

#### Example Response
```json
{
  "success": true,
  "message": "Forensic report created",
  "data": {
    "_id": "674a20508b23d10012a4f003",
    "reportId": "FR-2026-0004",
    "conclusion": "tampered",
    "confidence": 0.89,
    "status": "submitted"
  }
}
```

---

### 6. Shared Authenticated Endpoints (All Roles)

| Method | Endpoint | Purpose | Auth / RBAC | Body / Params |
|---|---|---|---|---|
| `GET` | `/api/users/profile` | Retrieve current authenticated operator profile | `auth` | — |
| `PUT` | `/api/users/profile` | Update own display name or email | `auth` | `{ name?, email? }` |
| `GET` | `/api/departments` | List departments with member/case counts | `auth` | Query: `status` |
| `GET` | `/api/departments/:id` | View single department details | `auth` | Param: `id` |
| `GET` | `/api/custody/:evidenceId` | View full chain of custody for an evidence item | `auth` | Param: `evidenceId` |
| `POST` | `/api/custody/:evidenceId` | Append a custody entry (`transfer`, `analyze`, `verify`, `review`, `seal`) | `auth` (role-checked per action) | `{ action, notes?, department?, currentHolder? }` |
| `GET` | `/api/chat/:room/messages` | Fetch paginated chat history for a room | `auth` | Param: `room`, Query: `page`, `limit` |
| `POST` | `/api/chat/:room/messages` | Send chat message (persisted + emitted via Socket.IO) | `auth` | `{ message, type? }` |

#### Example Request — `POST /api/custody/674a1e108b23d10012a4d005`
```json
{
  "action": "verify",
  "notes": "SHA-256 digest matches intake record; artifact integrity confirmed."
}
```

#### Example Response
```json
{
  "success": true,
  "message": "Custody entry added",
  "data": {
    "_id": "674a1e158b23d10012a4d006",
    "isSealed": false,
    "entries": [
      {
        "action": "ingested",
        "notes": "Evidence ingested into the system"
      },
      {
        "action": "verify",
        "notes": "SHA-256 digest matches intake record; artifact integrity confirmed."
      }
    ]
  }
}
```
