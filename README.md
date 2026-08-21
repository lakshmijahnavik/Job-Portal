# MERN Job Portal

A full-stack job portal built with React, Node.js, Express, MongoDB, Passport.js, and JWT authentication. The application supports two roles: applicants can discover and apply for jobs, while recruiters can create jobs and manage applications.

## Current Features

- Applicant and recruiter authentication with Passport.js and JWT.
- Recruiter job creation, editing, deletion, and application management.
- Applicant job search/filtering, profile management, resume/profile uploads, and SOP-based applications.
- **Skill-match scoring:** applicant job listings include a Jaccard-similarity percentage based on overlapping skills, matched case-insensitively.
- **Environment-based secrets:** the JWT signing secret is loaded from `backend/.env` instead of being hardcoded.
- **Login rate limiting:** `/auth/login` allows at most 5 requests per IP in a 15-minute window and returns HTTP 429 when the limit is exceeded.
- **Application email notifications:** recruiters can trigger email notifications when an application is accepted, rejected, or shortlisted. SMTP settings are configurable through environment variables.
- **Recruiter analytics dashboard:** recruiters can view per-job application totals, applied/shortlisted/accepted/rejected breakdowns, and average applicant ratings. MongoDB aggregation is used for the analytics calculations.

## Project Structure

```text
job-portal/
├── backend/
│   ├── db/
│   ├── lib/
│   ├── routes/
│   ├── public/
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   └── component/
│   │       └── recruiter/
│   │           └── RecruiterAnalytics.js
│   └── package.json
└── README.md
```

## Prerequisites

- Node.js and npm
- MongoDB running locally or a reachable MongoDB instance

## Backend Setup

```bash
cd backend
npm install
```

Copy `.env.example` to `.env` and fill in the values. The backend expects:

```text
JWT_SECRET=your_random_32_plus_character_secret
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=your_smtp_username
SMTP_PASS=your_smtp_password
```

For local email testing, use a service such as Mailtrap or Gmail SMTP with the appropriate credentials. Never commit `.env` or real credentials.

Start the backend:

```bash
npm start
```

The Express server runs on port `4444` by default and connects to the local `jobPortal` MongoDB database.

## Frontend Setup

```bash
cd frontend
npm install
npm start
```

The React development server runs on port `3000` by default.

## Important API Endpoints

- `POST /auth/signup` — create an applicant or recruiter account.
- `POST /auth/login` — authenticate with a 5-attempt/15-minute IP rate limit.
- `GET /api/jobs` — list jobs; applicants also receive `matchScore`.
- `POST /api/jobs` — create a recruiter job.
- `POST /api/jobs/:id/applications` — apply for a job.
- `PUT /api/applications/:id` — update application status according to role permissions.
- `GET /api/recruiter/analytics` — recruiter-only analytics endpoint protected by JWT.

## Technical Notes

### Skill Matching

`backend/lib/matchScore.js` normalizes both skill arrays to lowercase, removes empty values, calculates the intersection and union, and returns:

```text
(intersection size / union size) × 100
```

The result is rounded to the nearest integer.

### Recruiter Analytics

The analytics endpoint uses Mongoose's `aggregate()` on the `applications` collection. The pipeline filters by recruiter, joins jobs and applicant ratings, groups applications by job, calculates the four requested statuses, and averages valid applicant ratings. Recruiter jobs with zero applications are added to the final response so the dashboard does not omit newly created jobs.

### Security

JWT secrets and SMTP credentials are environment variables. The root `.gitignore` explicitly ignores `backend/.env`. Login requests are rate-limited to reduce brute-force attempts.

## Interview-Friendly Explanation

- **Jaccard similarity:** measures overlap between two sets of skills using intersection divided by union.
- **Rate limiting:** middleware counts requests per IP inside a rolling 15-minute window and blocks requests after five attempts.
- **Nodemailer:** sends status-change notifications through a configurable SMTP transporter.
- **MongoDB aggregation:** `$match`, `$lookup`, `$unwind`, `$group`, `$sort`, and `$project` transform application documents into recruiter-ready analytics.
- **JWT authorization:** existing Passport JWT middleware identifies the logged-in user before protected API routes execute.
