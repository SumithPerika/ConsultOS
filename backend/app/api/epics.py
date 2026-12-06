from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.epic import EpicResponse
from app.schemas.requirement import RequirementResponse
from app.services.epic_service import EpicService


router = APIRouter(
    prefix="/projects/{project_id}/epics",
    tags=["Epics"],
)


@router.get(
    "",
    response_model=list[EpicResponse],
)
def list_epics(
    project_id: int,
    db: Session = Depends(get_db),
):
    return EpicService.list_by_project(
        db=db,
        project_id=project_id,
    )


@router.get(
    "/{epic_id}",
    response_model=EpicResponse,
)
def get_epic(
    project_id: int,
    epic_id: int,
    db: Session = Depends(get_db),
):
    epic = EpicService.get(
        db=db,
        epic_id=epic_id,
    )

    if epic is None or epic.project_id != project_id:
        raise HTTPException(
            status_code=404,
            detail="Epic not found",
        )

    return epic


@router.get(
    "/{epic_id}/requirements",
    response_model=list[RequirementResponse],
)
def list_epic_requirements(
    project_id: int,
    epic_id: int,
    db: Session = Depends(get_db),
):
    epic = EpicService.get(
        db=db,
        epic_id=epic_id,
    )

    if epic is None or epic.project_id != project_id:
        raise HTTPException(
            status_code=404,
            detail="Epic not found",
        )

    return EpicService.list_requirements(
        db=db,
        epic_id=epic_id,
    )