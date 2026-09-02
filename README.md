# MERN Job Portal

## Overview
A full-stack job portal built with the MERN stack (MongoDB, Express, React, Node.js). The application supports two user roles — **applicants** and **recruiters** — with role-specific dashboards, authentication, and workflows.

## Features
- Role-based signup/login for applicants and recruiters (Passport.js local + JWT strategies, bcrypt password hashing)
- Recruiter job creation, editing, deletion, and application management
- Applicant job search/filtering, profile management, and resume/profile picture uploads
- **Skill-match scoring** — job listings show a Jaccard-similarity percentage between the applicant's skills and the job's required skills
- **Login rate limiting** — `/auth/login` allows a maximum of 5 attempts per IP per 15-minute window (HTTP 429 on limit exceeded)
- **Application email notifications** — recruiters can trigger status-change (accepted/rejected/shortlisted) emails via a configurable SMTP transporter
- **Recruiter analytics dashboard** — per-job application totals, status breakdown, and average applicant rating, computed via a MongoDB aggregation pipeline and visualized with Recharts

## Tech Stack
- **Frontend:** React 17, Material-UI v4, React Router v5, Axios, Recharts
- **Backend:** Node.js, Express 4
- **Database:** MongoDB via Mongoose
- **Auth:** Passport.js (local + JWT strategies), bcrypt
- **Other:** Multer (file uploads), Nodemailer (email), express-rate-limit

## Project Architecture
```text
job-portal/
├── backend/
│   ├── db/            # Mongoose models (User, Job, Application, Recruiter, JobApplicant, Rating)
│   ├── lib/            # Auth config, JWT middleware, match-score algorithm, mailer
│   ├── routes/         # auth, jobs/applications, uploads, downloads
│   ├── public/          # Uploaded resumes/profile images
│   └── server.js
├── frontend/
│   └── src/
│       └── component/
│           └── recruiter/RecruiterAnalytics.js
└── README.md
```

## Key Functionality
- **Skill Matching (`backend/lib/matchScore.js`):** Normalizes both skill arrays to lowercase, computes intersection and union sizes, and returns `(intersection / union) × 100` rounded to the nearest integer.
- **Recruiter Analytics:** A MongoDB aggregation pipeline (`$match → $lookup → $unwind → $group → $project`) joins applications to jobs and ratings, then computes total applications, status breakdown, and average applicant rating per job.
- **Authentication:** Passport local strategy authenticates login credentials; JWT protects all subsequent API routes via a custom `jwtAuth` middleware.

## Installation

### Backend
```bash
cd backend
npm install
```

### Frontend
```bash
cd frontend
npm install
```

## Environment Variables
Create `backend/.env` (see `backend/.env.example`):
```text
JWT_SECRET=your_random_32_plus_character_secret
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=your_smtp_username
SMTP_PASS=your_smtp_password
```
Never commit `.env` — it is already excluded via `.gitignore`.

## How to Run
```bash
# Terminal 1
cd backend
npm start        # runs on port 4444, connects to local MongoDB "jobPortal" database

# Terminal 2
cd frontend
npm start         # runs on port 3000
```
Requires a running local MongoDB instance (or update the connection string in `server.js`).

## API Endpoints
| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/signup` | Create an applicant or recruiter account |
| POST | `/auth/login` | Login (rate-limited: 5 attempts / 15 min) |
| GET | `/api/jobs` | List jobs (applicants receive `matchScore`) |
| POST | `/api/jobs` | Create a job (recruiter only) |
| PUT | `/api/jobs/:id` | Edit a job |
| DELETE | `/api/jobs/:id` | Delete a job |
| POST | `/api/jobs/:id/applications` | Apply to a job |
| PUT | `/api/applications/:id` | Update application status |
| GET | `/api/recruiter/analytics` | Recruiter-only analytics (JWT protected) |

## Database
MongoDB with the following collections: `users`, `recruiters`, `jobapplicants`, `jobs`, `applications`, `ratings`.

## Render Deployment

This repository includes a `render.yaml` Blueprint that creates a Node web service and React static site. It configures a health check, SPA rewrite, generated JWT secret, and a persistent disk for uploaded files.

1. Push the repository and create a **Blueprint** in Render from it.
2. Set backend `MONGODB_URI`. Set SMTP variables only when status emails are required.
3. Deploy the backend, then set frontend `REACT_APP_API_URL` to its `https://…onrender.com` URL.
4. Deploy the frontend, set backend `CLIENT_URL` to the frontend URL, and redeploy the backend.
5. Allow the Render service in MongoDB Atlas network access. Persistent uploads require a Render plan that supports disks.


## Future Enhancements
- Move MongoDB connection string to an environment variable
- Restrict CORS to known frontend origins
- Add automated tests for the matching algorithm and analytics pipeline
- Add pagination for large job/application lists
