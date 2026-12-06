import json

from fastapi import APIRouter, BackgroundTasks, Depends
from sqlalchemy.orm import Session

from app.api.dependencies import get_project_or_404
from app.database import SessionLocal, get_db
from app.schemas.workspace import AnalysisResultResponse, JobResponse
from app.services.analysis_result_service import AnalysisResultService
from app.services.job_service import JobService
from app.services.project_service import ProjectService
from app.workflows.discovery_workflow import DiscoveryWorkflow

router = APIRouter(
    prefix="/projects/{project_id}",
    tags=["Discovery"],
)


def _run_discovery_background(project_id: int, job_id: int) -> None:
    db = SessionLocal()
    try:
        project = ProjectService.get_project(db, project_id)
        job = JobService.get(db, job_id)
        if project is not None and job is not None:
            DiscoveryWorkflow.run(db=db, project=project, job=job)
    except Exception:
        pass
    finally:
        db.close()


@router.post("/discovery/run", response_model=JobResponse)
def run_discovery(
    project_id: int,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
):
    get_project_or_404(db, project_id)
    job = JobService.create(
        db=db,
        project_id=project_id,
        job_type="discovery_synthesis",
    )
    background_tasks.add_task(_run_discovery_background, project_id, job.id)
    return job


@router.get("/analysis", response_model=list[AnalysisResultResponse])
def list_analysis_results(
    project_id: int,
    db: Session = Depends(get_db),
):
    get_project_or_404(db, project_id)
    records = AnalysisResultService.list_by_project(db=db, project_id=project_id)

    results: list[AnalysisResultResponse] = []
    for item in records:
        try:
            parsed = json.loads(item.result_json)
        except json.JSONDecodeError:
            parsed = {"raw": item.result_json}

        results.append(
            AnalysisResultResponse(
                id=item.id,
                project_id=item.project_id,
                knowledge_source_id=item.knowledge_source_id,
                analysis_type=item.analysis_type,
                status=item.status,
                result=parsed,
                created_at=item.created_at,
            )
        )

    return results
