# PRIORIX — Enterprise Customer Support Intelligence (Phase II · Milestone 01)

PRIORIX is an NLP-based customer support ticket auto-tagger and priority predictor platform built with **React + TypeScript + Vite**, **FastAPI**, **SQLAlchemy + Alembic**, and **PostgreSQL**.

> **ML Integration Status (Honest Boundary):**
> Milestone 01 establishes the full-stack persistence layer and ML service contract. Ticket classification currently runs in **DEMO mode** using deterministic keyword rules (`backend/app/services/ml_service.py` and `src/simulation.ts`). Fine-tuned BERT inference will replace `DemoKeywordClassifier` in a subsequent milestone without changing the API or UI contract.

---

## Architecture Overview

- **Frontend (`src/`)**: Modular React + TypeScript + Vite application with Dashboard, Ticket Inbox (search, multi-attribute filters, detail triage panel), Create Ticket (validation, DEMO preview, PostgreSQL persistence), Analytics, and Workflow / About views.
- **Backend (`backend/app/`)**: FastAPI REST API with Pydantic v2 validation, CORS configuration, structured error handling, and a clean `TicketClassifierInterface` for future ML models.
- **Database (`docker-compose.yml`, `backend/alembic/`)**: PostgreSQL 16 managed via SQLAlchemy 2.0 and Alembic migrations.

---

## Prerequisites

- **Node.js** 18+ and npm
- **Python** 3.11+
- **Docker & Docker Compose** (for PostgreSQL) or a local PostgreSQL 16 instance

---

## Setup Instructions

### 1. Configure environment variables

Copy `.env.example` to `.env` at the project root and set a local database password:

```bash
cp .env.example .env
```

Never commit `.env` or any real credentials to Git.

### 2. Start PostgreSQL with Docker Compose

```bash
docker compose up -d
```

Wait for the `priorix-postgres` container health check to report healthy (`docker compose ps`).

### 3. Set up the FastAPI backend & run Alembic migrations

```bash
cd backend
python -m venv .venv
# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
# macOS / Linux:
# source .venv/bin/activate

pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```

Verify the backend health endpoint:
- Health check: `http://localhost:8000/api/health`
- Interactive API docs: `http://localhost:8000/docs`

### 4. Start the React frontend

From the project root (`phase2-core-foundation`):

```bash
npm install
npm run dev
```

Open the local Vite URL (default `http://localhost:5173`).

---

## Verification & Testing

### Backend tests

```bash
cd backend
pytest
```

### Frontend production build

```bash
npm run build
```

---

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | API and database health check |
| `POST` | `/api/tickets/analyze` | DEMO keyword classification preview (no DB write) |
| `POST` | `/api/tickets` | Create and persist a support ticket in PostgreSQL |
| `GET` | `/api/tickets` | List tickets with optional `search`, `status`, `priority`, `category`, `channel` |
| `GET` | `/api/tickets/{ticket_id}` | Retrieve a single ticket |
| `PATCH` | `/api/tickets/{ticket_id}` | Update triage fields, status, or suggested response |
| `PATCH` | `/api/tickets/{ticket_id}/status` | Update ticket status |
