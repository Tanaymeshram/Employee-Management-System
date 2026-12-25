# Employee Management System (MERN Stack)

A complete, professional HR Admin dashboard for managing employee records. Built with the
MERN stack: React on the frontend, Express and Node.js on the backend, and MongoDB Atlas
accessed through Mongoose.

## Project Overview

The application gives an organisation a centralised dashboard to maintain its employee
directory. Records are stored in MongoDB and managed through a documented REST API. The
React dashboard shows live statistics (computed from real records, never mock data) and
provides a searchable, filterable employee directory with full create, read, update and
delete workflows.

## Objectives

- Maintain employee records in a single MongoDB collection with a validated schema.
- Expose a clean REST API for all directory operations.
- Provide an HR admin dashboard with real statistics and responsive layouts.
- Support name search, department filtering, and both combined.
- Validate data on the client and the server, with meaningful error messages.

## Features

- **Create** employees with all six required fields and instant validation.
- **Read** the full directory in a table, plus a per-employee details page.
- **Update** employees through a pre-filled edit form.
- **Delete** employees after an explicit confirmation dialog; the list refreshes.
- **Search** by name, case-insensitive and partial, executed as a MongoDB query.
- **Filter** by department, including an “All Departments” option.
- **Combine** search and department filter in a single request.
- **Dashboard** with total employees, total departments and per-department statistics,
  all aggregated from the database.
- **Departments** page listing department-wise employee counts and team members.
- Loading, empty and error states for every data view.
- Success and error toast notifications for all mutations.
- Responsive layout for desktop, tablet and mobile.

## Technology Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, React Router, JavaScript (ES modules), HTML5, CSS3, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose 8 |
| Testing | Node.js test runner, Supertest, mongodb-memory-server |

## Folder Structure

```
employee-management-system/
│
├── frontend/
│   ├── src/
│   │   ├── assets/            # Global stylesheet
│   │   ├── components/        # Sidebar, table, modal, toasts, states, cards
│   │   ├── pages/             # Dashboard, Employees, EmployeeForm, Details, Departments
│   │   ├── services/           # API client and shared validation
│   │   ├── App.jsx             # Routes and layout
│   │   └── main.jsx            # Entry point
│   ├── index.html
│   ├── vite.config.js          # Dev proxy /api -> http://localhost:5000
│   ├── package.json
│   └── .env.example
│
├── backend/
│   ├── config/                 # MongoDB connection
│   ├── controllers/            # Employee CRUD, search, filter, stats
│   ├── middleware/             # Async handler and central error handler
│   ├── models/                 # Mongoose Employee schema
│   ├── routes/                  # Express router
│   ├── scripts/                 # Optional in-memory DB dev helper
│   ├── test/                    # API integration test suite
│   ├── server.js                # App entry point
│   ├── package.json
│   └── .env.example
│
├── .gitignore
└── README.md
```

## Prerequisites

- Node.js 18 or newer
- npm 9 or newer
- A MongoDB Atlas cluster (free tier is sufficient)

## Installation

```bash
git clone https://github.com/<your-username>/Employee-Management-System-MERN.git
cd Employee-Management-System-MERN
```

## Backend Setup

1. Install dependencies:

   ```bash
   cd backend
   npm install
   ```

2. Create the environment file from the template:

   ```bash
   cp .env.example .env     # Windows PowerShell: Copy-Item .env.example .env
   ```

3. Fill in `MONGO_URI` with your Atlas connection string (see the next section).

4. Start the API:

   ```bash
   npm run dev        # development with reload
   # or
   npm start          # plain run
   ```

   The API listens on `http://localhost:5000` and logs the MongoDB connection status.
   Verify it with `curl http://localhost:5000/api/health`.

## MongoDB Atlas Configuration

1. Create a free cluster at <https://www.mongodb.com/cloud/atlas>.
2. Under **Database Access**, create a database user with a password.
3. Under **Network Access**, allow connections from your current IP address
   (or `0.0.0.0/0` for deployment platforms such as Render).
4. Click **Connect → Drivers**, copy the `mongodb+srv://...` string.
5. Replace `<password>` with the database user password and append the database name:

   ```
   mongodb+srv://myuser:mypassword@cluster0.xxxxx.mongodb.net/employees?retryWrites=true&w=majority
   ```

6. Put the string in `backend/.env` as `MONGO_URI`. Never commit `.env`; the repository
   contains `.env.example` only, and `.gitignore` excludes all `.env*` files.

No credentials are hardcoded anywhere in the code, and the frontend only talks to the
backend, so the connection string never reaches the browser bundle.

## Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The React app runs at `http://localhost:5173`. During development Vite proxies every
`/api/*` request to the Express server on port 5000, so no CORS setup is needed.

## Environment Variables

### `backend/.env`

| Variable | Description | Example |
| --- | --- | --- |
| `PORT` | Port for the Express API | `5000` |
| `MONGO_URI` | MongoDB Atlas connection string | `mongodb+srv://user:pass@cluster/employees` |
| `CLIENT_ORIGIN` | Optional comma-separated allowed origins for CORS | `http://localhost:5173` |

### `frontend/.env` (optional)

| Variable | Description | Example |
| --- | --- | --- |
| `VITE_API_URL` | API base URL when the frontend is deployed separately from the API | `https://ems-api.onrender.com/api` |

When `VITE_API_URL` is empty the client requests `/api/...` relative to its own origin,
which is what the development proxy and same-origin production deployments use.

## Run Commands

| Command | Where | Purpose |
| --- | --- | --- |
| `npm install` | `backend` and `frontend` | Install dependencies |
| `npm run dev` | `backend` | Start the API with file watching |
| `npm start` | `backend` | Start the API |
| `npm test` | `backend` | Run the 27-case API integration suite |
| `npm run dev` | `frontend` | Start the Vite development server |
| `npm run build` | `frontend` | Build the production bundle into `frontend/dist` |
| `npm run preview` | `frontend` | Serve the production build locally |

## API Documentation

Base URL: `http://localhost:5000/api`

All responses are JSON. Successful responses use `{ "success": true, ... }`; errors use
`{ "success": false, "message": "..." }` and, for validation failures, an `errors` object
keyed by field name.

### Employee Fields

| Field | Type | Rules |
| --- | --- | --- |
| `name` | String | Required, 2–80 characters |
| `email` | String | Required, valid format, unique across employees |
| `phone` | String | Required, 7–20 digits (spaces, `+`, `-`, `(`, `)` allowed) |
| `department` | String | Required |
| `designation` | String | Required |
| `joiningDate` | Date | Required, valid date, cannot be in the future |

### Endpoints

#### `POST /api/employees`

Creates an employee.

```json
{
  "name": "Priya Menon",
  "email": "priya.menon@company.com",
  "phone": "+91 98200 11223",
  "department": "Engineering",
  "designation": "QA Engineer",
  "joiningDate": "2023-02-14"
}
```

- `201` with `{ success, message, data }` when created.
- `400` with field errors, or when the email already exists.
- `500` for unexpected server errors.

#### `GET /api/employees`

Lists employees, newest first.

| Query | Description |
| --- | --- |
| `search` | Case-insensitive, partial name match (`name = { $regex, $options: 'i' }`) |
| `department` | Exact department match; `All` or omitted returns every employee |

Both parameters can be combined: `GET /api/employees?search=pri&department=Engineering`.

- `200` with `{ success, count, data }`.

#### `GET /api/employees/stats`

Dashboard statistics aggregated from stored records.

- `200` with `{ success, data: { totalEmployees, totalDepartments, departments: [{ department, count }] } }`.

#### `GET /api/employees/:id`

Returns a single employee.

- `200` with `{ success, data }`.
- `400` when the id is not a valid ObjectId.
- `404` when no employee has that id.

#### `PUT /api/employees/:id`

Updates an employee. Send the complete record; the edit form submits all six fields.

- `200` with the updated document.
- `400` for validation failures or an email owned by another employee.
- `404` when the employee does not exist.

#### `DELETE /api/employees/:id`

Deletes an employee.

- `200` with the removed document.
- `400` for an invalid id.
- `404` when the employee does not exist.

#### `GET /api/health`

Liveness and database connection probe. Returns `200` with a `database` field of
`connected` or `disconnected`; useful for deployment health checks.

### Status Codes Used

`200` OK, `201` Created, `400` Bad Request (validation, duplicate email, malformed id),
`404` Not Found (missing employee or unknown route), `500` Internal Server Error.

## Testing

The backend ships with an integration suite (`backend/test/api.test.js`) that starts a real
in-memory MongoDB, connects Mongoose to it, and exercises the Express app with Supertest.
It covers:

- Creating an employee with all six fields and reading it back (persistence).
- Listing, pagination-free search, department filter, and combined filtering.
- Reading a single employee by id.
- Updating an employee and verifying the stored result.
- Deleting an employee and verifying the refreshed list plus the follow-up 404.
- Duplicate email rejection on create and on update.
- Empty-body, malformed email/phone, invalid date and future-date validation with 400s.
- Invalid and unknown ObjectIds returning 400 and 404.
- Unknown routes returning JSON 404.

Run it with:

```bash
cd backend
npm test
```

Current result: **27 tests, 27 passed, 0 failed.**

The same flows were additionally verified end to end through the running Vite development
server, whose `/api` proxy forwarded create, list, search, filter, combined filter, stats,
read, update and delete requests to the Express API.

## Deployment

The frontend is configured for production builds (`npm run build` produces `frontend/dist`)
and the backend reads `PORT` and `MONGO_URI` from environment variables only.

### Option A — Render (recommended)

1. **Backend (Web Service)**
   - Root directory: `backend`
   - Build command: `npm install`
   - Start command: `npm start`
   - Environment: `MONGO_URI` (Atlas string), `PORT=5000`, `CLIENT_ORIGIN` set to your
     frontend URL. Remember to allow Render's outbound IPs in Atlas Network Access,
     or allow `0.0.0.0/0` for the database user.

2. **Frontend (Static Site)**
   - Root directory: `frontend`
   - Build command: `npm install && npm run build`
   - Publish directory: `dist`
   - Environment: `VITE_API_URL=https://<your-api-service>.onrender.com/api`

3. Open the frontend URL and confirm the dashboard loads statistics from the API.

### Option B — Single host

Serve `frontend/dist` statically from Express and keep the API under `/api`, or deploy the
frontend to any static host (Netlify, Vercel) and set `VITE_API_URL` to the API base URL.
Enable CORS on the backend with `CLIENT_ORIGIN` if the origins differ.

## Security Notes

- The Atlas connection string lives only in `backend/.env`, which `.gitignore` excludes.
- `.env.example` files document the required variables without secrets.
- Search input is escaped before being compiled into a MongoDB `$regex`, so users cannot
  inject regex operators.
- All API responses are JSON; unknown routes return a JSON 404 instead of a stack trace.
