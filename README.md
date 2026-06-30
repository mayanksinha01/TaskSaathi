# Prodigy AI

> An autonomous AI productivity companion that helps users complete work **before** deadlines.

Unlike reminder apps, Prodigy AI actively plans work, predicts missed deadlines, schedules
tasks, tracks progress, and continuously adapts the user's schedule — moving from **Reminder AI**
to **Execution AI**.

> **Status:** Phase 1 (project foundation) complete. No business features are implemented yet.
> See [`docs/architecture.md`](docs/architecture.md) for the full architecture and build plan.

---

## Architecture Summary

Prodigy AI is a **monorepo** with two deployable applications and a shared infrastructure stack:

- **`frontend/`** — Next.js 15 (App Router, React 19) SPA/SSR app.
- **`backend/`** — FastAPI service built on Clean Architecture (controllers → services →
  repositories → models), with async SQLAlchemy, Alembic migrations, Redis, and Celery.
- **`docker/`** — supporting container assets (Postgres + pgvector init).
- **`.github/`** — CI workflows.

The backend follows the **Repository Pattern** with **Dependency Injection**; every feature
module will own a controller, service, repository, schema, model, and tests.

---

## Tech Stack

| Layer          | Technologies                                                                          |
| -------------- | ------------------------------------------------------------------------------------- |
| Frontend       | Next.js 15, React 19, TypeScript, TailwindCSS, shadcn/ui, Framer Motion, Zustand, TanStack Query, React Hook Form, Zod |
| Backend        | FastAPI, Python 3.12+, SQLAlchemy (async), Alembic, Pydantic, Celery                  |
| Database       | PostgreSQL + pgvector                                                                  |
| Cache / Queue  | Redis (cache + Celery broker/result backend)                                          |
| Auth (config)  | Firebase Admin SDK, JWT                                                                |
| AI (later)     | OpenAI, LangGraph, Embeddings, Whisper, OCR                                            |
| Deployment     | Docker, Docker Compose, GitHub Actions                                                 |

---

## Prerequisites

- **Node.js** ≥ 20
- **Python** ≥ 3.12
- **Docker** + **Docker Compose** (for the full stack)
- A local **PostgreSQL** (with pgvector) and **Redis** if running without Docker

---

## Installation

```bash
# 1. Clone and enter the repo
git clone <your-repo-url> prodigy-ai && cd prodigy-ai

# 2. Create your environment file
cp .env.example .env            # then fill in secrets

# 3a. Frontend deps
cd frontend && npm install && cd ..

# 3b. Backend deps (virtualenv recommended)
cd backend
python -m venv .venv
# Windows:  .venv\Scripts\activate
# Unix:     source .venv/bin/activate
pip install -r requirements-dev.txt
cd ..
```

---

## Running with Docker (recommended)

The entire stack — Postgres (pgvector), Redis, FastAPI backend, Celery worker, and the Next.js
frontend — starts with one command:

```bash
cp .env.example .env
docker compose up --build
```

| Service   | URL                                |
| --------- | ---------------------------------- |
| Frontend  | http://localhost:3000              |
| Backend   | http://localhost:8000              |
| API docs  | http://localhost:8000/docs         |
| Health    | http://localhost:8000/health       |

The backend container runs `alembic upgrade head` on startup (which enables the `pgvector`
extension) before serving requests.

---

## Running locally (without Docker)

**Backend**

```bash
cd backend
source .venv/bin/activate          # or .venv\Scripts\activate on Windows
alembic upgrade head               # requires Postgres running
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
# Celery worker (separate terminal, requires Redis running):
celery -A app.core.celery_app.celery_app worker --loglevel=info
```

**Frontend**

```bash
cd frontend
cp .env.local.example .env.local   # optional; sensible defaults exist
npm run dev                        # http://localhost:3000
```

---

## Folder Structure

```
prodigy-ai/
├─ frontend/                # Next.js 15 app
│  ├─ app/                  # App Router (layout, page, providers)
│  ├─ components/           # ui/ dashboard/ tasks/ calendar/ chat/ analytics/ layout/
│  ├─ hooks/                # React hooks (TanStack Query, etc.)
│  ├─ services/             # API client + feature services
│  ├─ store/                # Zustand stores
│  ├─ lib/                  # utils, env, shared client libs
│  ├─ types/                # shared TypeScript types
│  ├─ styles/               # global CSS / design tokens
│  ├─ utils/                # pure helper functions
│  ├─ assets/               # bundled assets
│  ├─ public/               # static files
│  └─ middleware.ts         # edge middleware (pass-through in Phase 1)
│
├─ backend/                 # FastAPI app
│  ├─ app/
│  │  ├─ api/               # routers (v1/) + DI deps
│  │  ├─ controllers/       # request orchestration
│  │  ├─ services/          # business logic
│  │  ├─ repositories/      # data access (Repository Pattern)
│  │  ├─ models/            # SQLAlchemy ORM models (none in Phase 1)
│  │  ├─ schemas/           # Pydantic schemas
│  │  ├─ database/          # engine, session, declarative base
│  │  ├─ middleware/        # request context, CORS
│  │  ├─ auth/              # Firebase + JWT (Phase 2)
│  │  ├─ ai/                # langgraph/ prompts/ (Phase 6+)
│  │  ├─ core/              # logging, exceptions, redis, celery
│  │  ├─ config/            # settings
│  │  └─ main.py            # application factory
│  ├─ alembic/              # migrations (+ baseline pgvector migration)
│  ├─ tests/                # pytest
│  ├─ pyproject.toml        # deps + tooling config
│  └─ requirements*.txt
│
├─ docker/                  # postgres init, container assets
├─ docs/                    # architecture.md (source of truth)
├─ .github/workflows/       # CI
├─ docker-compose.yml
├─ .env.example
├─ .editorconfig
├─ LICENSE
└─ README.md
```

---

## Development Workflow

1. Read [`docs/architecture.md`](docs/architecture.md) — it is the single source of truth.
2. Work one **phase** at a time (see the Build Order in the architecture doc).
3. Each backend feature module gets: controller, service, repository, schema, model, tests.
4. Keep code typed, linted, and formatted; CI enforces all of this on every push/PR.

---

## Commands

**Frontend** (`cd frontend`)

| Command             | Description                          |
| ------------------- | ------------------------------------ |
| `npm run dev`       | Start the dev server                 |
| `npm run build`     | Production build                     |
| `npm run start`     | Serve the production build           |
| `npm run lint`      | ESLint                               |
| `npm run typecheck` | TypeScript type checking             |
| `npm run format`    | Prettier (write)                     |

**Backend** (`cd backend`)

| Command                                              | Description              |
| ---------------------------------------------------- | ------------------------ |
| `uvicorn app.main:app --reload`                      | Run the API server       |
| `alembic upgrade head`                               | Apply migrations         |
| `alembic revision --autogenerate -m "msg"`           | Create a migration       |
| `celery -A app.core.celery_app.celery_app worker`    | Run the Celery worker    |
| `ruff check . && black --check . && mypy app`        | Lint + type check        |
| `pytest`                                             | Run tests                |

---

## Environment Setup

Copy `.env.example` to `.env` and fill in the values. The file documents placeholders for
PostgreSQL, Redis, Firebase, OpenAI, JWT, LangGraph, pgvector, and the application URLs. The
frontend additionally reads `NEXT_PUBLIC_*` variables (see `frontend/.env.local.example`).

> Never commit a real `.env` — it is git-ignored.

---

## License

[MIT](LICENSE)
