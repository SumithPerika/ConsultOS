from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.dependencies import require_project_access
from app.database import get_db
from app.models.project import Project
from app.schemas.workspace import ActivityLogResponse
from app.services.activity_service import ActivityService

router = APIRouter(
    prefix="/projects/{project_id}/activity",
    tags=["Activity"],
)


@router.get("", response_model=list[ActivityLogResponse])
def list_activity(
    project_id: int,
    project: Project = Depends(require_project_access),
    db: Session = Depends(get_db),
):
    entries = ActivityService.list_by_project(db=db, project_id=project_id)

    if not entries:
        entry = ActivityService.record(
            db=db,
            project_id=project.id,
            title="Project workspace initialized",
            description=(
                f"Workspace ready for {project.project_name} "
                f"({project.client_name})."
            ),
            category="workspace",
            status="completed",
        )
        return [entry]

    return entries
