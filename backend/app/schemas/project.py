# backend/app/schemas/project.py

from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator


class ProjectOutputs(BaseModel):
    brd: bool = False
    prd: bool = False
    srs: bool = False
    architecture: bool = False
    userStories: bool = False
    uiFlows: bool = False
    testCases: bool = False


class ProjectCreate(BaseModel):
    project_name: str
    client_name: str
    industry: str
    description: str

    discovery_method: (
        Literal["upload", "voice", "manual", "documents"] | None
    ) = None

    discovery_notes: str | None = None

    documents_required: list[str] = Field(
        default_factory=list
    )

    timeline: str | None = None

    team_size: int | None = None

    priority: (
        Literal["low", "medium", "high", "critical"] | None
    ) = None

    outputs: ProjectOutputs = Field(
        default_factory=ProjectOutputs
    )

    @field_validator("documents_required", mode="before")
    @classmethod
    def default_documents_required(cls, value: Any) -> Any:
        return [] if value is None else value

    @field_validator("outputs", mode="before")
    @classmethod
    def default_outputs(cls, value: Any) -> Any:
        return ProjectOutputs() if value is None else value


class ProjectUpdate(BaseModel):
    project_name: str | None = None
    client_name: str | None = None
    industry: str | None = None
    description: str | None = None

    discovery_method: (
        Literal["upload", "voice", "manual", "documents"] | None
    ) = None

    discovery_notes: str | None = None
    documents_required: list[str] | None = None
    timeline: str | None = None
    team_size: int | None = None

    priority: (
        Literal["low", "medium", "high", "critical"] | None
    ) = None

    outputs: ProjectOutputs | None = None


class ProjectResponse(ProjectCreate):
    id: int
    owner_id: int | None = None

    model_config = ConfigDict(from_attributes=True)
