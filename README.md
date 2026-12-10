# AIDNEX — Intelligent Emergency Response & Supply Chain Coordination

AIDNEX is a full-stack emergency command-centre platform designed to coordinate disaster relief operations, supply networks, and AI-assisted decision support.

## Architecture

- **Frontend (`frontend/`)**: React + TypeScript + Vite + Tailwind CSS
  - `src/components/layout/` — Responsive command-centre `Sidebar` and `Topbar`
  - `src/components/overview/` — KPI cards, incident activity feed, regional map placeholder, and AI activity panel
  - `src/components/incidents/` — Emergency Incident Management (CRUD, search/filters, status timeline, related relief requests)
  - `src/components/relief/` — Relief Requests Management (KPIs, approval workflow, fulfillment tracking)
  - `src/components/supply/` — Supply Network & Allocation (inventory CRUD, low-stock warnings, validated allocations, history)
  - `src/components/agents/` — AI Command Center (`AgentSwarmView`, `AgentDetailView`, human-in-the-loop approval queue)
  - `src/agents/` — Agent definitions and backend/fallback coordination engine
- **Backend (`backend/`)**: Python FastAPI + Google GenAI SDK (`google-genai`)
  - `main.py` — FastAPI app, CORS, rate limiting, and `/health`, `/api/agents/run/{agent_id}`, `/api/agents/workflow` endpoints
  - `agents/` — Six specialized Gemini agents (*Incident Analysis*, *Risk Assessment*, *Relief Coordination*, *Supply Optimization*, *Logistics*, *Command Intelligence*)
  - `services/` — `gemini_service.py` (centralized config, timeout, transient 429/503/5xx retry), `agent_service.py`, `validation_service.py`
  - `schemas/` — Pydantic v2 request/response models
  - `tests/` — Pytest suite (`test_agents.py`)

## Setup & Running Locally

### 1. Backend (FastAPI + Gemini)
```powershell
cd backend
python -m venv ..\.venv
..\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```
Copy `backend/.env.example` to `backend/.env` and set your `GEMINI_API_KEY`:
```env
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.5-flash
GEMINI_TIMEOUT_SECONDS=25
```
Start the API server:
```powershell
uvicorn main:app --reload
```

### 2. Frontend (React + Vite)
```powershell
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

## Testing & Verification

- **Backend tests**:
  ```powershell
  cd backend
  ..\.venv\Scripts\python.exe -m pytest tests/test_agents.py -v
  ```
- **Frontend production build**:
  ```powershell
  cd frontend
  npm run build
  ```
