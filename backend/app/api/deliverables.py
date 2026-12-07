from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException
from sqlalchemy.orm import Session

from app.api.dependencies import require_project_access
from app.database import SessionLocal, get_db
from app.models.project import Project
from app.schemas.deliverable import DeliverableResponse
from app.services.deliverable_service import DELIVERABLE_META, DeliverableService
from app.services.project_service import ProjectService
from app.workers.deliverable_worker import DeliverableWorker

router = APIRouter(
    prefix="/projects/{project_id}/deliverables",
    tags=["Deliverables"],
)


def _run_all_deliverables_background(project_id: int) -> None:
    db = SessionLocal()
    try:
        project = ProjectService.get_project(db, project_id)
        if project is not None:
            DeliverableWorker.generate_all_enabled(db=db, project=project)
    finally:
        db.close()


@router.get("", response_model=list[DeliverableResponse])
def list_deliverables(
    project: Project = Depends(require_project_access),
    db: Session = Depends(get_db),
):
    return DeliverableService.list_by_project(db=db, project=project)


@router.post("/generate-all", response_model=list[DeliverableResponse])
def generate_all_deliverables(
    project_id: int,
    background_tasks: BackgroundTasks,
    project: Project = Depends(require_project_access),
    db: Session = Depends(get_db),
):
    deliverables = DeliverableService.sync_for_project(db, project)

    for item in deliverables:
        if item.enabled:
            item.status = "queued"
            item.progress = 5
            item.error_message = None

    db.commit()
    for item in deliverables:
        db.refresh(item)

    background_tasks.add_task(_run_all_deliverables_background, project_id)
    return deliverables


@router.post(
    "/{deliverable_key}/generate",
    response_model=DeliverableResponse,
)
def generate_deliverable(
    deliverable_key: str,
    project: Project = Depends(require_project_access),
    db: Session = Depends(get_db),
):
    if deliverable_key not in DELIVERABLE_META:
        raise HTTPException(
            status_code=404,
            detail=f"Unknown deliverable key: {deliverable_key}",
        )

    try:
        return DeliverableWorker.generate_deliverable(
            db=db,
            project=project,
            deliverable_key=deliverable_key,
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
