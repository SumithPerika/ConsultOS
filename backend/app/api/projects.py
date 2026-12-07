from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user_optional, require_project_access
from app.core.config import settings
from app.database import get_db
from app.models.project import Project
from app.models.user import User
from app.schemas.project import ProjectCreate, ProjectResponse, ProjectUpdate
from app.services.project_service import ProjectService

router = APIRouter(
    prefix="/projects",
    tags=["Projects"],
)


@router.post("", response_model=ProjectResponse)
def create_project(
    project: ProjectCreate,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_current_user_optional),
):
    if settings.AUTH_REQUIRED and current_user is None:
        raise HTTPException(status_code=401, detail="Authentication required")

    return ProjectService.create_project(
        db=db,
        project=project,
        owner_id=current_user.id if current_user else None,
    )


@router.get("", response_model=list[ProjectResponse])
def list_projects(
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_current_user_optional),
):
    if settings.AUTH_REQUIRED:
        if current_user is None:
            raise HTTPException(status_code=401, detail="Authentication required")
        return ProjectService.list_projects(db=db, owner_id=current_user.id)

    return ProjectService.list_projects(db=db)


@router.get("/{project_id}", response_model=ProjectResponse)
def get_project(
    project: Project = Depends(require_project_access),
):
    return project


@router.patch("/{project_id}", response_model=ProjectResponse)
def update_project(
    updates: ProjectUpdate,
    project: Project = Depends(require_project_access),
    db: Session = Depends(get_db),
):
    return ProjectService.update_project(
        db=db,
        project_id=project.id,
        updates=updates,
    )


@router.delete("/{project_id}", status_code=204)
def delete_project(
    project: Project = Depends(require_project_access),
    db: Session = Depends(get_db),
):
    ProjectService.delete_project(
        db=db,
        project_id=project.id,
    )
    return Response(status_code=204)
