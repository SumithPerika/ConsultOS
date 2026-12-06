from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict


class JobResponse(BaseModel):
    id: int
    project_id: int
    job_type: str
    status: str
    progress: int
    current_stage: str | None = None
    result: str | None = None
    error_message: str | None = None
    created_at: datetime
    completed_at: datetime | None = None

    model_config = ConfigDict(from_attributes=True)


class ActivityLogResponse(BaseModel):
    id: int
    project_id: int
    title: str
    description: str
    category: str
    status: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class AnalysisResultResponse(BaseModel):
    id: int
    project_id: int
    knowledge_source_id: int | None = None
    analysis_type: str
    status: str
    result: dict[str, Any]
    created_at: datetime


class AgentStatusResponse(BaseModel):
    id: str
    name: str
    role: str
    detail: str
    status: str
    deliverables_completed: int
    deliverables_total: int
    active_job_stage: str | None = None


class EpicGenerateRequest(BaseModel):
    force: bool = False
