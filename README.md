# Employee Management System — MERN Stack

A full-stack HR admin dashboard for managing employee records.  
**React · Node.js · Express · MongoDB Atlas · Mongoose**

---

## Assessment Criteria Checklist

| Criterion | How it is met |
|-----------|--------------|
| **Separate `client` / `server` folders** | `client/` holds all React/Vite code; `server/` holds the Express API, Mongoose model, routes, controllers and middleware — zero overlap. |
| **Proper error handling & HTTP status codes** | Every API route returns `200`, `201`, `400`, `404`, or `500` with a JSON body. A central error middleware catches Mongoose `ValidationError`, duplicate-key `11000`, `CastError` (bad ObjectId), and unhandled exceptions. Unknown routes get a JSON `404`. |
| **Input validation — frontend & backend** | Frontend: validates all 6 fields before the network call, shows inline red errors and green "looks good" hints, and displays an error-summary banner. Backend: re-validates independently (the two layers use the same rules), returns `400` with per-field error objects. Neither layer trusts the other. |
| **Responsive layout (mobile / tablet / desktop)** | Desktop → sortable table. Mobile (≤ 700 px) → table disappears, replaced by employee cards. Sidebar collapses to a hamburger on ≤ 820 px. Forms go single-column on small screens. All tested at 400 px, 768 px and 1280 px. |
| **README with setup steps & environment variables** | See sections below — prerequisites, clone, backend setup, Atlas config, frontend setup, env variables table, run commands, and API reference. |

---

## Project Structure

```
Employee-Management-System/
├── client/                   ← React 18 + Vite (all UI code)
│   ├── src/
│   │   ├── assets/             styles.css  (single global stylesheet)
│   │   ├── components/         Sidebar · EmployeeTable · StatCard
│   │   │                       ConfirmDialog · Toast · States
│   │   ├── pages/              Dashboard · Employees · EmployeeForm
│   │   │                       EmployeeDetails · Departments
│   │   └── services/           api.js (fetch wrapper) · validation.js
│   ├── index.html
│   ├── vite.config.js          (dev proxy /api → localhost:5000)
│   ├── .env.example
│   └── package.json
│
├── server/                    ← Node.js + Express + Mongoose (all API code)
│   ├── config/db.js            MongoDB connection
│   ├── controllers/            employeeController.js — all 6 route handlers
│   ├── middleware/             errorHandler.js — central error + asyncHandler
│   ├── models/Employee.js      Mongoose schema (6 required fields)
│   ├── routes/employeeRoutes.js Express Router
│   ├── test/api.test.js        27 integration tests (Node test runner + Supertest)
│   ├── server.js               Entry point
│   ├── .env.example
│   └── package.json
│
├── .gitignore                  excludes node_modules, .env, dist
└── README.md
```

---

## Prerequisites

- Node.js 18 +
- npm 9 +
- A free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster

---

## Installation & Setup

### 1 — Clone the repository

```bash
git clone https://github.com/Tanaymeshram/Employee-Management-System.git
cd Employee-Management-System
```

### 2 — Backend setup

```bash
cd server
npm install
```

Create the env file:

```bash
# Windows PowerShell
Copy-Item .env.example .env

# macOS / Linux
cp .env.example .env
```

Open `server/.env` and set your values (see **Environment Variables** below).

Start the API server:

```bash
npm run dev      # development (auto-restarts on file change)
# or
npm start        # production
```

The API starts on `http://localhost:5000`.  
Verify: `GET http://localhost:5000/api/health` → `{ "database": "connected" }`

### 3 — Frontend setup

Open a second terminal:

```bash
cd client
npm install
npm run dev
```

The app opens at `http://localhost:5173`.  
Vite proxies every `/api/*` request to the backend — no CORS issues in development.

---

## MongoDB Atlas Configuration

1. Go to [cloud.mongodb.com](https://cloud.mongodb.com) → create a free cluster.
2. **Database Access** → add a database user (username + password).
3. **Network Access** → add your IP (or `0.0.0.0/0` to allow all).
4. **Connect → Drivers** → copy the `mongodb+srv://` connection string.
5. Replace `<password>` with your user's password and add the database name:

```
mongodb+srv://youruser:yourpassword@cluster0.xxxxx.mongodb.net/employees?retryWrites=true&w=majority
```

6. Paste this string as `MONGO_URI` in `server/.env`.

> The connection string is **never committed**. `.gitignore` excludes `.env` files, and only `.env.example` (no secrets) is tracked.

---

## Environment Variables

### `server/.env`

| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| `MONGO_URI` | ✅ | MongoDB Atlas connection string | `mongodb+srv://user:pass@cluster/employees` |
| `PORT` | optional | Port for the API (default 5000) | `5000` |
| `CLIENT_ORIGIN` | optional | Allowed CORS origin | `http://localhost:5173` |

### `client/.env` *(optional)*

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_API_URL` | API base URL for production deploys | `https://my-api.onrender.com/api` |

Leave `VITE_API_URL` empty in development — the Vite proxy handles routing.

---

## Run Commands

| Command | Directory | Purpose |
|---------|-----------|---------|
| `npm install` | `server` | Install backend dependencies |
| `npm run dev` | `server` | Start API (development) |
| `npm start` | `server` | Start API (production) |
| `npm test` | `server` | Run 27-case API integration suite |
| `npm install` | `client` | Install frontend dependencies |
| `npm run dev` | `client` | Start Vite dev server |
| `npm run build` | `client` | Build production bundle → `client/dist` |
| `npm run preview`| `client` | Preview the production build locally |

---

## API Endpoints

Base URL: `http://localhost:5000/api`

All responses are JSON: `{ success, message?, data?, errors? }`

| Method | Endpoint | Description | Success | Errors |
|--------|----------|-------------|---------|--------|
| `POST` | `/employees` | Create employee | `201` | `400` (validation / duplicate email) |
| `GET` | `/employees` | List all employees | `200` | — |
| `GET` | `/employees?search=&department=` | Search + filter | `200` | — |
| `GET` | `/employees/stats` | Dashboard statistics | `200` | — |
| `GET` | `/employees/:id` | Get one employee | `200` | `400` (bad id), `404` |
| `PUT` | `/employees/:id` | Update employee | `200` | `400`, `404` |
| `DELETE` | `/employees/:id` | Delete employee | `200` | `400`, `404` |
| `GET` | `/health` | Liveness + DB probe | `200` | — |

### Status codes used

| Code | Meaning |
|------|---------|
| `200` | OK |
| `201` | Created |
| `400` | Bad request (validation failed, duplicate email, malformed id) |
| `404` | Not found (employee or route) |
| `500` | Internal server error |

---

## Validation Rules

Both layers enforce the same rules independently.

| Field | Rules |
|-------|-------|
| Name | Required · 2–80 characters |
| Email | Required · valid format · unique |
| Phone | Required · 7–20 digits (spaces, `+`, `-`, `(`, `)` allowed) |
| Department | Required |
| Designation | Required |
| Joining Date | Required · valid date · cannot be in the future |

---

## Features

- **CRUD** — Create, read (list + detail), update (pre-filled form), delete with confirmation.
- **Search** — Case-insensitive partial name search via MongoDB `$regex`.
- **Filter** — Department dropdown with *All Departments* option.
- **Combined** — Search and filter work together in a single API call.
- **Dashboard** — Live stats (total employees, departments, per-department bar chart) aggregated from MongoDB.
- **Responsive** — Table on desktop, card layout on mobile, hamburger sidebar on tablet.
- **Validation** — Frontend inline errors + summary banner; backend re-validates independently.
- **Error handling** — Central Express middleware, JSON error bodies, correct HTTP status codes.
- **Notifications** — Animated toast on every create / update / delete / error.

---

## Deployment (Render)

## Deployment

The Employee Management System uses a hybrid deployment architecture.

### Frontend – Render (Static Site)
- **Platform:** Render
- **Root Directory:** `client`
- **Build Command:** `npm install && npm run build`
- **Publish Directory:** `dist`
- **Hosting:** Render Static Site

### Backend – Base44 (Backend as a Service)
- **Platform:** Base44
- **Backend Hosting:** Base44 Cloud
- **Database:** Base44 Managed Database
- **Authentication:** Base44 Authentication
- **Backend Functions:** Base44 Cloud Functions
- **Integration:** Base44 JavaScript SDK

### Live Application
https://refreshing-empower-hr-flow.base44.app

### Project Repository
https://github.com/Tanaymeshram/Employee-Management-System

**Note:** The frontend communicates with Base44's managed backend through the Base44 SDK. No separate Express server or MongoDB connection string is required when using Base44 as the backend.






