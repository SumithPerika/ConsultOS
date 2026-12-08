# ConsultOS

AI Operating System for Software Consulting — transforming client discovery, documents, and voice notes into requirements, epics, architecture, and implementation-ready consulting deliverables using multi-agent AI.

---

## Tech Stack

- **Backend:** FastAPI, SQLAlchemy 2, PostgreSQL, Alembic, Google Gemini (`google-genai`), Docling
- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Zustand
- **Containerization:** Docker & Docker Compose

---

## Repository Structure

```text
ConsultOS/
├── backend/
│   ├── alembic/                # Database migrations (0000_initial -> ec4d5acb5ff8)
│   ├── app/
│   │   ├── ai/                 # Gemini client (timeout + fallback) & prompt library
│   │   ├── api/                # REST endpoints (auth, projects, discovery, documents, requirements, epics, deliverables, agents, jobs, activity)
│   │   ├── core/               # Application settings & env configuration
│   │   ├── database/           # SQLAlchemy engine, base, session
│   │   ├── models/             # ORM models
│   │   ├── processing/         # Docling & plain-text document extraction
│   │   ├── schemas/            # Pydantic request/response schemas
│   │   ├── services/           # Domain services
│   │   ├── workers/            # Business Analyst & multi-agent Deliverable workers
│   │   └── workflows/          # Document processing, requirement extraction, discovery synthesis
│   ├── tests/                  # Automated unittest API/integration tests
│   ├── Dockerfile
│   ├── .env.example
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── app/                # Landing, /login, /register, /projects, /projects/new, /projects/[projectId]/*
│   │   ├── components/         # Workspace, discovery, project wizard, landing, UI components
│   │   ├── context/            # WorkspaceContext
│   │   ├── hooks/              # useProject, useAgents, useDiscovery, useProjectForm
│   │   ├── services/           # Typed API clients routed through apiFetch
│   │   └── store/              # Zustand auth, discovery, and workspace stores
│   ├── Dockerfile
│   └── .env.example
├── docs/                       # Product specs, user flows, and architecture blueprint
└── docker-compose.yml
```

---

## Core Capabilities

- **Project Workspaces & Configuration:** Searchable directory (`/projects`), 5-step creation wizard (`/projects/new`), editable settings & project deletion (`/projects/[projectId]/settings`), and PostgreSQL persistence across refreshes.
- **Document & Voice Discovery:** Upload PDF, DOCX, PPTX, XLSX, MD, HTML, images, or TXT files (`/projects/[projectId]/discovery`) for parsing, chunking, and AI requirement extraction, or capture live voice dictation / audio recordings transcribed by Gemini.
- **Requirements & Epics:** Full requirements CRUD (`/projects/[projectId]/requirements`), status tracking (`draft` / `approved` / `rejected`), and AI epic generation with requirement assignment validation.
- **Multi-Agent Deliverables:** Four specialized AI agents (`Business Analyst`, `Solution Architect`, `UX Specialist`, `QA Engineer`) generating `BRD`, `PRD`, `SRS`, `Solution Architecture`, `User Stories`, `UI Flows`, and `Test Cases` with Markdown preview and `.md` export (`/projects/[projectId]/overview` and `/agents`).
- **Authentication & Ownership:** PBKDF2 password hashing + HS256 JWT tokens (`/login`, `/register`, `/api/v1/auth/*`) with configurable `AUTH_REQUIRED` enforcement.

---

## Local Development

### 1. Backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env   # Fill in DATABASE_URL and GEMINI_API_KEY
alembic upgrade head
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

API health check: `http://127.0.0.1:8000/health`

### 2. Frontend

```powershell
cd frontend
copy .env.example .env.local
npm install
npm run dev
```

App URL: `http://localhost:3000`

---

## Testing & Verification

```powershell
# Backend API & integration tests
cd backend
.\.venv\Scripts\python.exe -m unittest discover -s tests -v

# Frontend lint, typecheck, and production build
cd frontend
npm run lint
npx tsc --noEmit
npm run build
```

---

## Deployment

### Docker Compose

1. Create `backend/.env` from `backend/.env.example` with production `GEMINI_API_KEY`, `JWT_SECRET_KEY`, `CORS_ORIGINS`, and `AUTH_REQUIRED=true`.
2. Build and launch Postgres, FastAPI (runs `alembic upgrade head` automatically), and Next.js:

```bash
NEXT_PUBLIC_API_URL=https://api.yourdomain.com/api/v1 docker compose up --build -d
```

### Split Cloud Hosting (e.g. Vercel + Render/Railway)

- **Backend:** Deploy `backend/` with `pip install -r requirements.txt` and start command `alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port $PORT`. Mount a persistent disk for `UPLOAD_DIR` and configure `DATABASE_URL`, `GEMINI_API_KEY`, `CORS_ORIGINS`, `AUTH_REQUIRED=true`, `JWT_SECRET_KEY`, and `DEBUG=false`.
- **Frontend:** Deploy `frontend/` with `NEXT_PUBLIC_API_URL=https://your-backend-url/api/v1` set prior to `npm run build`.
