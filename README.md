# FindMyTutor - Local Tutor Discovery Portal

FindMyTutor is a location-based tutor matching web application that connects school/college pupils with qualified private educators within local areas. Students can easily discover teachers using subject keyword queries, neighborhood locations, pincode selectors, or monthly price thresholds.

This project is built using React for single-page client rendering, and Node.js with Express for the REST API endpoint layer. Data persistence adapts dynamically, utilising standard MongoDB schemas via Mongoose (when configured) or a robust local file-state DB fallback for zero-configuration preview sandbox environments.

## Core Features

### 👤 Multiple User Roles & Access Checks
- **Students**: Search available listings, save bookmarked favorites, send expectation-laden study inquiries directly to tutors, and write class reviews.
- **Tutors**: Configure public credentials portfolios (subjects, experience, monthly rate, mode, location details), accept/reject incoming inquiries, and check written students reviews.
- **Admin**: Audit registration indexes, monitor analytical stats (total users, inquiries transacted), and delete fake or reported accounts to secure system integrity.

### 🌐 Micro-Location Match Engine
- Clean keyword-matching on neighborhood attributes (areas, addressing keywords, exact pincodes, and cities) to surface matching local classes instead of heavy GIS libraries.
- Filters class arrangements by direct modes: Home visit tuition, Online lessons, or Both.

### 📜 Direct Inquiry Board
- Facilitates private, intent-focused communication channels.
- Protects student and tutor contact indices (telephone, email channels) behind accepted/approved inquiry statuses to prevent spam.

---

## Technical Stack & Libraries

- **Frontend Layer**: React 19, Tailwind CSS v4, Lucide React icons, Axios, React Router DOM v6.
- **Backend API Server**: Node.js, Express, jsonwebtoken (JWT Auth), bcryptjs (hash encryption).
- **Persistent Database**: Mongoose / MongoDB Atlas (or Local JSON fallbacks).

---

## Directory Index Structure

```
├── data/                    # Local JSON database storage folders
├── server/                  # Core Express server modules
│   ├── auth.ts              # JWT verify middlewares, hash operations
│   └── db.ts                # Dual-mode database configurations & seed scripts
├── src/                     # React Single-page codebase files
│   ├── components/          # Sharable interface cards or navbars
│   ├── context/             # AuthContext session states Provider
│   ├── pages/               # Public and dashboard views
│   ├── services/            # Axios API coordination client
│   ├── App.tsx              # Router paths configurations
│   ├── index.css            # Tailwind theme configurations & Google fonts
│   └── main.tsx             # DOM entry mounts
├── server.ts                # Express server listener & Vite integration
├── package.json             # Build script declarations & dependencies
└── tsconfig.json            # Typescript parameters
```

---

## Configuration & Environment Variables

Create a `.env` file at the root directory based on `.env.example`:

```env
# MongoDB Atlas link details. Leave blank to run 100% locally out of the box.
MONGODB_URI="mongodb+srv://<username>:<password>@cluster.mongodb.net/findmytutor"

# Session JWT secret key phrase
JWT_SECRET="findmytutor-secure-jwt-key-2026"
```

---

## Setup & Local Development Actions

### 1. Extract and Install Dependencies
Install all NPM dependencies cataloged in `package.json`:
```bash
npm install
```

### 2. Launch Local Development Server
Boot up the Express server with live TypeScript integration (utilizes `tsx server.ts` internally):
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) inside your web browser.

### 3. Build & Production Start Commands
Build static frontend bundles and pack the backend TS server with `esbuild` assets:
```bash
npm run build
```
Run the compiled standalone node backend:
```bash
npm start
```

---

## REST API Contract Overview

### 🔒 Core Authentication Paths
- `POST /api/auth/register` - Create student or tutor credentials and issue JWT.
- `POST /api/auth/login` - Verify password and generate valid session JWT.
- `GET /api/auth/me` - Fetch active user profile from Bearer Headers.
- `PUT /api/auth/profile` - Modify name, phone, or password attributes.

### 📐 Tutor Directory Indices
- `GET /api/tutors` - List or search tutors matching query filters.
- `GET /api/tutors/:id` - Load specific tutor profile bios and written reviews.
- `POST /api/tutors/my-profile` - Create or update active Tutor profile specifications.

### ✉️ Inquiries Flow
- `POST /api/inquiries` - Send private study expectations to a tutor.
- `GET /api/inquiries/tutor` - List inquiries received (Active Tutor only).
- `GET /api/inquiries/student` - List inquiries dispatched (Active Student only).
- `PUT /api/inquiries/:id/status` - Action inquiry as 'accepted' or 'rejected'.

---

## Setup & Deployment Guide

### Database Setup (MongoDB Atlas)
1. Register a free account details at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a Shared cluster, designate database users with complete access rights, and whitelist IP entry rules.
3. Extract your cluster connection link string, substitute credentials, and place it in the `MONGODB_URI` environment variable.

### Backend Hosting deployment (Render.com)
1. Connect your Github repository to [Render.com](https://render.com).
2. Choose **Web Service** parameters, select Node as your environment.
3. Configure Build Command: `npm run build` and Start Command: `npm start`.
4. Register `MONGODB_URI` and `JWT_SECRET` in environment variables sections.

### Frontend Hosting deployment (Vercel)
- Because this project is fully integrated (the Express server hosts the static frontend files compiled inside `/dist`), deploying the single Render web service will completely serve both layers seamlessly under one domain!

---

## Mock Testing Guide Credentials
For fast recruiting reviews, presets are seeded locally with password `admin123`:
1. **Student Access**: `arun@student.com`
2. **Tutor Access**: `rajesh@findmytutor.com`
3. **Admin Panel Access**: `admin@findmytutor.com`
