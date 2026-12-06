from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.requirement import (
    RequirementCreate,
    RequirementResponse,
)
from app.services.requirement_service import RequirementService


router = APIRouter(
    prefix="/projects/{project_id}/requirements",
    tags=["Requirements"],
)


@router.post("", response_model=RequirementResponse)
def create_requirement(
    project_id: int,
    payload: RequirementCreate,
    db: Session = Depends(get_db),
):
    return RequirementService.create(
        db=db,
        project_id=project_id,
        knowledge_source_id=payload.knowledge_source_id,
        title=payload.title,
        description=payload.description,
        requirement_type=payload.requirement_type,
        priority=payload.priority,
        source=payload.source,
    )


@router.get("", response_model=list[RequirementResponse])
def list_requirements(
    project_id: int,
    db: Session = Depends(get_db),
):
    return RequirementService.list_by_project(
        db=db,
        project_id=project_id,
    )


@router.get("/{requirement_id}", response_model=RequirementResponse)
def get_requirement(
    project_id: int,
    requirement_id: int,
    db: Session = Depends(get_db),
):
    requirement = RequirementService.get(
        db=db,
        requirement_id=requirement_id,
    )

    if requirement is None or requirement.project_id != project_id:
        raise HTTPException(
            status_code=404,
            detail="Requirement not found",
        )

    return requirement