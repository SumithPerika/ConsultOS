from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models.project import Project
from app.services.project_service import ProjectService


def get_project_or_404(db: Session, project_id: int) -> Project:
    project = ProjectService.get_project(db=db, project_id=project_id)
    if project is None:
        raise HTTPException(status_code=404, detail="Project not found")
    return project
