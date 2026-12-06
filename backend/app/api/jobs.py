from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.api.dependencies import get_project_or_404
from app.database import get_db
from app.schemas.workspace import JobResponse
from app.services.job_service import JobService

router = APIRouter(
    prefix="/projects/{project_id}/jobs",
    tags=["Jobs"],
)


@router.get("", response_model=list[JobResponse])
def list_jobs(
    project_id: int,
    db: Session = Depends(get_db),
):
    get_project_or_404(db, project_id)
    return JobService.list_project_jobs(db=db, project_id=project_id)


@router.get("/{job_id}", response_model=JobResponse)
def get_job(
    project_id: int,
    job_id: int,
    db: Session = Depends(get_db),
):
    get_project_or_404(db, project_id)
    job = JobService.get(db=db, job_id=job_id)

    if job is None or job.project_id != project_id:
        raise HTTPException(status_code=404, detail="Job not found")

    return job
