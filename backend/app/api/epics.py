from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.api.dependencies import require_project_access
from app.database import get_db
from app.models.project import Project
from app.schemas.epic import EpicResponse
from app.schemas.requirement import RequirementResponse
from app.schemas.workspace import EpicGenerateRequest
from app.services.activity_service import ActivityService
from app.services.epic_generation_service import EpicGenerationService
from app.services.epic_service import EpicService
from app.services.job_service import JobService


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
    _project: Project = Depends(require_project_access),
    db: Session = Depends(get_db),
):
    return EpicService.list_by_project(
        db=db,
        project_id=project_id,
    )


@router.post("/generate")
def generate_epics(
    project_id: int,
    payload: EpicGenerateRequest | None = None,
    _project: Project = Depends(require_project_access),
    db: Session = Depends(get_db),
):
    force = payload.force if payload else False

    job = JobService.create(
        db=db,
        project_id=project_id,
        job_type="epic_generation",
    )
    JobService.update(
        db=db,
        job=job,
        status="running",
        progress=30,
        current_stage="Generating Epics with AI",
    )

    try:
        result = EpicGenerationService.generate_for_project(
            db=db,
            project_id=project_id,
            force=force,
        )
    except ValueError as exc:
        JobService.fail(db=db, job=job, message=str(exc))
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        JobService.fail(db=db, job=job, message=str(exc))
        raise HTTPException(status_code=500, detail=str(exc)) from exc

    JobService.complete(
        db=db,
        job=job,
        result=f"Created {result.get('epics_created', 0)} epics.",
    )
    ActivityService.record(
        db=db,
        project_id=project_id,
        title="Epics generated",
        description=(
            f"Generated {result.get('epics_created', 0)} epic(s) and assigned "
            f"{result.get('requirements_assigned', 0)} requirement(s)."
        ),
        category="requirements",
    )
    return result


@router.get(
    "/{epic_id}",
    response_model=EpicResponse,
)
def get_epic(
    project_id: int,
    epic_id: int,
    _project: Project = Depends(require_project_access),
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
    _project: Project = Depends(require_project_access),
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
