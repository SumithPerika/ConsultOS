from datetime import datetime

from pydantic import BaseModel, ConfigDict


class RequirementCreate(BaseModel):
    title: str
    description: str
    requirement_type: str = "functional"
    priority: str = "medium"
    knowledge_source_id: int | None = None
    source: str = "manual"


class RequirementUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    requirement_type: str | None = None
    priority: str | None = None
    status: str | None = None
    epic_id: int | None = None


class RequirementResponse(RequirementCreate):
    id: int
    project_id: int
    epic_id: int | None = None
    status: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
