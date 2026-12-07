from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.api.dependencies import require_project_access
from app.database import get_db
from app.models.project import Project
from app.schemas.workspace import JobResponse
from app.services.job_service import JobService

router = APIRouter(
    prefix="/projects/{project_id}/jobs",
    tags=["Jobs"],
)


@router.get("", response_model=list[JobResponse])
def list_jobs(
    project_id: int,
    _project: Project = Depends(require_project_access),
    db: Session = Depends(get_db),
):
    return JobService.list_project_jobs(db=db, project_id=project_id)


@router.get("/{job_id}", response_model=JobResponse)
def get_job(
    project_id: int,
    job_id: int,
    _project: Project = Depends(require_project_access),
    db: Session = Depends(get_db),
):
    job = JobService.get(db=db, job_id=job_id)

    if job is None or job.project_id != project_id:
        raise HTTPException(status_code=404, detail="Job not found")

    return job
