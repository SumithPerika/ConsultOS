from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy.orm import Session

from app.api.dependencies import require_project_access
from app.database import get_db
from app.models.project import Project
from app.schemas.requirement import (
    RequirementCreate,
    RequirementResponse,
    RequirementUpdate,
)
from app.services.activity_service import ActivityService
from app.services.requirement_service import RequirementService


router = APIRouter(
    prefix="/projects/{project_id}/requirements",
    tags=["Requirements"],
)


@router.post("", response_model=RequirementResponse)
def create_requirement(
    project_id: int,
    payload: RequirementCreate,
    _project: Project = Depends(require_project_access),
    db: Session = Depends(get_db),
):
    requirement = RequirementService.create(
        db=db,
        project_id=project_id,
        knowledge_source_id=payload.knowledge_source_id,
        title=payload.title,
        description=payload.description,
        requirement_type=payload.requirement_type,
        priority=payload.priority,
        source=payload.source,
    )
    ActivityService.record(
        db=db,
        project_id=project_id,
        title="Requirement added",
        description=f'Added requirement "{requirement.title}".',
        category="requirements",
    )
    return requirement


@router.get("", response_model=list[RequirementResponse])
def list_requirements(
    project_id: int,
    _project: Project = Depends(require_project_access),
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
    _project: Project = Depends(require_project_access),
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


@router.patch("/{requirement_id}", response_model=RequirementResponse)
def update_requirement(
    project_id: int,
    requirement_id: int,
    updates: RequirementUpdate,
    _project: Project = Depends(require_project_access),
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

    return RequirementService.update(
        db=db,
        requirement=requirement,
        updates=updates,
    )


@router.delete("/{requirement_id}", status_code=204)
def delete_requirement(
    project_id: int,
    requirement_id: int,
    _project: Project = Depends(require_project_access),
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

    RequirementService.delete(db=db, requirement_id=requirement_id)
    return Response(status_code=204)
