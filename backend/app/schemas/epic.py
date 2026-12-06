from pydantic import BaseModel, Field


class EpicCreate(BaseModel):
    title: str = Field(min_length=1, max_length=255)
    description: str = Field(min_length=1)
    priority: str = "medium"
    status: str = "draft"
    ai_confidence: int = Field(default=0, ge=0, le=100)


class EpicResponse(BaseModel):
    id: int
    project_id: int
    title: str
    description: str
    priority: str
    status: str
    ai_confidence: int
    source: str

    class Config:
        from_attributes = True


class EpicRequirementAssignment(BaseModel):
    requirement_id: int
    epic_id: int