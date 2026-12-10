import time
from collections import defaultdict, deque
from pathlib import Path
from typing import Deque, Dict

from dotenv import load_dotenv

load_dotenv(dotenv_path=Path(__file__).resolve().parent / ".env")

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware

from schemas.agent_schemas import (
    AgentId,
    AgentRunRequest,
    AgentRunResponse,
    WorkflowRunResponse,
)
from services.agent_service import run_coordination_workflow, run_single_agent
from services.validation_service import (
    validate_agent_request,
    validate_request_size,
)

app = FastAPI(
    title="AIDNEX API",
    description="Intelligent Emergency Response & Supply Chain Coordination",
    version="0.2.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://aidnexs.netlify.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    return response

# Simple in-memory rate limiter (30 requests per 60 seconds per client IP)
RATE_LIMIT_WINDOW_SEC = 60
RATE_LIMIT_MAX_REQUESTS = 30
_request_log: Dict[str, Deque[float]] = defaultdict(deque)


def _check_rate_limit(client_ip: str) -> None:
    now = time.monotonic()
    q = _request_log[client_ip]
    while q and now - q[0] > RATE_LIMIT_WINDOW_SEC:
        q.popleft()
    if len(q) >= RATE_LIMIT_MAX_REQUESTS:
        raise HTTPException(
            status_code=429,
            detail="Rate limit exceeded. Please wait before retrying.",
        )
    q.append(now)


@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "service": "aidnex-backend",
        "mode": "gemini-agents",
    }


@app.post("/api/agents/run/{agent_id}", response_model=AgentRunResponse)
async def execute_single_agent(agent_id: AgentId, request: Request):
    _check_rate_limit(request.client.host if request.client else "unknown")
    raw_body = await request.body()
    try:
        validate_request_size(raw_body)
        payload = AgentRunRequest.model_validate_json(raw_body)
        validate_agent_request(payload)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    return await run_single_agent(agent_id, payload)


@app.post("/api/agents/workflow", response_model=WorkflowRunResponse)
async def execute_workflow(request: Request):
    _check_rate_limit(request.client.host if request.client else "unknown")
    raw_body = await request.body()
    try:
        validate_request_size(raw_body)
        payload = AgentRunRequest.model_validate_json(raw_body)
        validate_agent_request(payload)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    return await run_coordination_workflow(payload)
