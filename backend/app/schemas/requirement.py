from datetime import datetime

from pydantic import BaseModel


class RequirementCreate(BaseModel):
    title: str
    description: str
    requirement_type: str = "functional"
    priority: str = "medium"
    knowledge_source_id: int | None = None
    source: str = "manual"


class RequirementResponse(RequirementCreate):
    id: int
    project_id: int
    status: str
    created_at: datetime

    class Config:
        from_attributes = True