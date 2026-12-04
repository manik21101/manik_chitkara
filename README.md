# HireSphere — Full-Stack Applicant Tracking System (ATS)

HireSphere is a MERN stack job recruitment and Applicant Tracking System (ATS) connecting **Job Seekers (Candidates)**, **Recruiters / Employers**, and **Platform Administrators** across the complete hiring lifecycle.

## Technology Stack
- **Structure & Styling:** HTML5, CSS3, Bootstrap, React Bootstrap
- **Programming:** JavaScript ES6+
- **Frontend:** React.js, React Router (nested & protected routes), Redux Toolkit (**configured strictly with `thunk: false`** — synchronous slices with Fetch API calls in components/hooks), Context API (`ToastContext`, `SocketContext`), Fetch API, Socket.IO Client
- **Backend:** Node.js, Express.js, Socket.IO
- **Database:** MongoDB, Mongoose (references, `populate()`, unique compound indexes, text/lookup indexes, aggregation pipelines, optional transactions)
- **Authentication:** JWT (`jsonwebtoken`), `bcryptjs`
- **File Upload & Resume Parsing:** Multer (PDF resumes, avatar/logo images with type & size validation) + `pdf-parse` (review-before-save extraction)
- **API Testing:** Postman (`postman/HireSphere.postman_collection.json`)
- **Deployment Ready:** Vercel (`client/vercel.json`), Render (`server`), MongoDB Atlas

---

## Project Structure
```
├── server/                 # Node.js + Express + Mongoose + Socket.IO API
│   ├── src/
│   │   ├── config/         # MongoDB connection & Socket.IO setup
│   │   ├── controllers/    # Modular route controllers
│   │   ├── middleware/     # JWT auth, RBAC, Multer uploads, validation, error handler
│   │   ├── models/         # 11 Mongoose schemas (Users, Companies, Jobs, CandidateProfiles, etc.)
│   │   ├── routes/         # Express route definitions
│   │   └── utils/          # Profile completion, job matcher, PDF parser, ICS generator, logger
│   └── uploads/            # Local storage for resumes, avatars, and company logos
├── client/                 # React.js + Vite + Bootstrap + React Bootstrap + Redux Toolkit (no thunk)
│   ├── src/
│   │   ├── api/            # Fetch API client with JWT authorization
│   │   ├── components/     # Reusable UI, layout, job, and notification components
│   │   ├── context/        # ToastContext & SocketContext
│   │   ├── hooks/          # useDebounce & useAuthLoader
│   │   ├── pages/          # Public, Candidate, Recruiter, and Admin pages
│   │   └── store/          # Redux Toolkit store (thunk: false) & synchronous slices
└── postman/                # Postman API test collection (success & failure cases)
```

---

## Setup & Running Locally

### 1. Environment Variables
- Backend: Copy `server/.env.example` to `server/.env` and set `MONGO_URI` (local MongoDB or MongoDB Atlas) and `JWT_SECRET`.
- Frontend: Copy `client/.env.example` to `client/.env`.

### 2. Install Dependencies
```bash
cd server && npm install
cd ../client && npm install
```

### 3. Start Development Servers
```bash
# Terminal 1 (Backend)
cd server && npm run dev

# Terminal 2 (Frontend)
cd client && npm run dev
```
Frontend runs on `http://localhost:5173` and Backend API runs on `http://localhost:5000/api`.

---

## Key Features Implemented
1. **Authentication & RBAC:** Registration, login, bcryptjs hashing, JWT auth, role-protected frontend & backend routes, forgot/reset password, account editing & deactivation.
2. **Candidate Profile & Resume Parsing:** Personal info, profile picture, education, experience, skills, certifications, projects, achievements, LinkedIn/GitHub links, dynamic profile completion %, PDF upload/replacement, and PDF resume parsing with mandatory user review before saving.
3. **Company & Job Management:** Company registration with logo upload and Admin verification workflow; full job CRUD, close/reopen, applicant count tracking, and owner-only authorization.
4. **Job Discovery & Matching:** Server-side search, multi-filter (location, salary, experience, job type), sorting, pagination, wishlist (`SavedJobs`), and transparent skill-overlap matching (with explicit non-objective hiring decision notice).
5. **Applications & Offer Letter:** Apply with saved or newly uploaded PDF resume, duplicate prevention via unique `{ jobId, candidateId }` index, closed/expired job rejection, status history timeline, recruiter internal notes (hidden from candidates), and printable/downloadable Offer Letter when `Selected`.
6. **Interview Scheduling, Evaluation & Real-Time Notifications:** Future date/time validation, reschedule/cancel, `.ics` calendar export & Google Calendar link, multi-round 100-point scorecard (`30 + 25 + 20 + 15 + 10`), Socket.IO real-time notifications, and MongoDB aggregation analytics for Recruiters & Admins.

Password reset emails are not configured. In development (`NODE_ENV=development`), the reset token is returned by the API so the flow can be demonstrated; other environments never include the token.
