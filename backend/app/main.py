from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

import app.models  # noqa: F401
from app.api.activity import router as activity_router
from app.api.agents import router as agent_router
from app.api.auth import router as auth_router
from app.api.deliverables import router as deliverable_router
from app.api.discovery import router as discovery_router
from app.api.documents import router as document_router
from app.api.epics import router as epic_router
from app.api.jobs import router as job_router
from app.api.knowledge import router as knowledge_router
from app.api.projects import router as project_router
from app.api.requirements import router as requirement_router
from app.core.config import settings
from app.database import Base, engine


# ---------------------------------------------------------
# Lifespan
# ---------------------------------------------------------

@asynccontextmanager
async def lifespan(_app: FastAPI):
    # Alembic is the source of truth for schema migrations; keep
    # create_all opt-in for bootstrapping fresh local databases only.
    if settings.AUTO_CREATE_TABLES:
        Base.metadata.create_all(bind=engine)
    yield


# ---------------------------------------------------------
# FastAPI Application
# ---------------------------------------------------------

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    lifespan=lifespan,
)


# ---------------------------------------------------------
# CORS
# ---------------------------------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------------------------------------
# API Routers
# ---------------------------------------------------------

for api_router in (
    auth_router,
    project_router,
    document_router,
    requirement_router,
    knowledge_router,
    epic_router,
    deliverable_router,
    job_router,
    agent_router,
    activity_router,
    discovery_router,
):
    app.include_router(
        api_router,
        prefix=settings.API_PREFIX,
    )


# ---------------------------------------------------------
# Root
# ---------------------------------------------------------

@app.get("/")
def root():
    return {
        "message": "Welcome to ConsultOS API",
    }


# ---------------------------------------------------------
# Health Check
# ---------------------------------------------------------

@app.get("/health")
def health():
    return {
        "status": "healthy",
        "service": settings.APP_NAME,
        "version": settings.APP_VERSION,
    }
