# SwiftRoute — Full-Stack Courier & Logistics Management Platform

A complete full-stack courier & logistics platform built with **React + Vite + Tailwind CSS + DaisyUI** on the frontend and **Python FastAPI + PostgreSQL + SQLAlchemy 2.0 + JWT + Bcrypt** on the backend.

---

## Features & University Rubric Coverage

### Backend (FastAPI + PostgreSQL + SQLAlchemy)
- **Authentication & Authorization**
  - JWT login & signup with **bcrypt** password hashing (`rounds=12`).
  - Access + Refresh tokens with distinct secrets & `type` claims (prevents token confusion).
  - Refresh token rotation & server-side logout revocation (`refresh_tokens` table).
  - Forgot-password & reset-password with SHA-256 hashed single-use expiring tokens (`password_reset_tokens` table), optional SMTP delivery, and env-gated demo fallback.
  - Role-based route protection (`Admin` vs `User`) plus strict ownership (IDOR) checks.
- **Extended Data Listing**
  - Case-insensitive wildcard-escaped search (tracking ID, title, sender/receiver name, cities).
  - Filter by **status**, **category**, **courier**, and **date range** (`date_from`, `date_to`).
  - Whitelisted sorting (`created_at`, `title`, `shipping_cost`, `weight_kg`, `estimated_delivery`, `status`).
  - Configurable pagination (`page`, `page_size`) returning full metadata (`total`, `total_pages`, `has_next`, `has_prev`).
- **CRUD & Validation**
  - Full CRUD for **Shipments**, **Couriers**, **Users**, and **Shipment Tracking Events**.
  - Server-side shipping cost calculation & validated status transition state machine.
  - Dedicated non-PII public tracking endpoint (`GET /api/tracking/{tracking_id}`).
  - Pydantic v2 request validation + PostgreSQL constraints.

### Frontend (React + Vite + Tailwind CSS + DaisyUI)
- **React Router** public, guest, customer, and admin protected routes (`ProtectedRoute`, `RoleRoute`, `GuestRoute`).
- **Axios** interceptor with automatic single-flight **401 token refresh queue** and expiry handling.
- **React Hot Toast** notifications for all auth, CRUD, and error events.
- **Admin Dashboard** (KPI cards, status breakdown bars, 7-day trend chart, recent shipments) and **Customer Dashboard**.
- **Search, Filter, Date Range, Sorting & Pagination** synced with URL query parameters (`useSearchParams`) and debounced search.
- Reusable **Loading Skeletons**, **Error states with Retry**, **Empty states**, and custom **Confirmation Modals**.
- Responsive mobile, tablet, and desktop layouts with collapsible sidebar drawer and mobile card view.
- Light (`swiftroute`) & Dark mode theme toggle powered by DaisyUI.
- **React Icons** (`react-icons/fi`).

---

## Demo Evaluation Credentials (Seeded)

| Role | Email | Password |
| --- | --- | --- |
| **Admin** | `admin@swiftroute.dev` | `Admin@123` |
| **Normal User** | `user@swiftroute.dev` | `User@123` |

*(Additional seeded customer accounts: `nadia@swiftroute.dev` / `Customer@123`, `tanvir@swiftroute.dev` / `Customer@123`.)*

Sample tracking IDs after seeding: `CLP-2026-100101`, `CLP-2026-100103`, `CLP-2026-100104`, `CLP-2026-100106`.

---

## Local Setup

### 1. Start PostgreSQL
Using Docker:
```bash
docker compose up -d
```
*(Or point `backend/.env` `DATABASE_URL` to your local PostgreSQL, Neon, or Supabase database.)*

### 2. Backend Setup
```bash
cd backend
python -m venv .venv
# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
# macOS / Linux:
# source .venv/bin/activate

pip install -r requirements.txt
copy .env.example .env   # Windows (use `cp` on macOS/Linux)
# Edit .env with strong JWT secrets and your DATABASE_URL

alembic upgrade head
python -m app.services.seed
uvicorn app.main:app --reload --port 8000
```
- API Docs (Swagger UI): `http://localhost:8000/docs`
- Health Check: `http://localhost:8000/health`

Run automated backend tests:
```bash
python -m pytest -v
```

### 3. Frontend Setup
```bash
cd frontend
npm install
copy .env.example .env   # Windows (use `cp` on macOS/Linux)
npm run dev
```
- Frontend App: `http://localhost:5173`

---

## Project Structure

```text
courier-logistics-platform/
├── docker-compose.yml        # Local PostgreSQL 16 service
├── backend/
│   ├── alembic/              # Database migrations (0001_initial_schema)
│   ├── app/
│   │   ├── api/routes/       # auth, users, couriers, shipments, tracking, dashboard
│   │   ├── core/             # config, constants, database, security (bcrypt + PyJWT)
│   │   ├── models/           # SQLAlchemy 2.0 ORM models
│   │   ├── schemas/          # Pydantic v2 validation schemas
│   │   ├── services/         # auth, pricing, shipment, email, idempotent seed
│   │   └── tests/            # pytest integration test suite
│   ├── requirements.txt
│   └── start.sh              # Render production start script
└── frontend/
    ├── public/_redirects     # Netlify SPA fallback
    ├── vercel.json           # Vercel SPA fallback
    └── src/
        ├── api/              # Axios client + single-flight refresh queue
        ├── components/       # Reusable common, data & form components
        ├── context/          # AuthContext (JWT state)
        ├── layouts/          # PublicLayout & DashboardLayout
        ├── pages/            # public/, user/, shared/, admin/
        ├── routes/           # AppRoutes + Protected/Role/Guest guards
        └── utils/            # constants, formatters, validators, errorHandler
```

---

## Deployment Guide

### Backend (Render)
1. Create a **PostgreSQL** database on Render (or Neon/Supabase).
2. Create a **Web Service** pointing to `backend/`:
   - Build Command: `pip install -r requirements.txt`
   - Start Command: `bash start.sh`
3. Set environment variables: `DATABASE_URL`, `JWT_SECRET_KEY`, `JWT_REFRESH_SECRET_KEY`, `CORS_ORIGINS` (your deployed frontend URL), `FRONTEND_URL`, `DEMO_RETURN_RESET_LINK` (`false` in real production, or `true` only if grading without SMTP).
4. Run `python -m app.services.seed` once in Render Shell to populate demo data.

### Frontend (Vercel / Netlify)
1. Import repository with Root Directory set to `frontend/`.
2. Build Command: `npm run build` | Output Directory: `dist`.
3. Set environment variable: `VITE_API_BASE_URL=https://<your-backend-url>/api`.
4. SPA rewrites are already included via `vercel.json` and `public/_redirects`.

---

## Submission Links Checklist
- **GitHub Repository:** https://github.com/muzahid003187/courier-logistics-platform
- **Live Frontend URL (Vercel):** https://courier-logistics-platform-seven.vercel.app/
- **Live Backend URL (Render):** https://courier-logistics-platform-mj8w.onrender.com
- **API Docs (Swagger UI):** https://courier-logistics-platform-mj8w.onrender.com/docs
- **Admin Account:** `admin@swiftroute.dev` / `Admin@123`
- **Customer Account:** `user@swiftroute.dev` / `User@123`
