# backend/app/services/project_service.py

from sqlalchemy.orm import Session

from app.models.project import Project
from app.schemas.project import ProjectCreate


class ProjectService:
    @staticmethod
    def create_project(
        db: Session,
        project: ProjectCreate,
    ) -> Project:
        db_project = Project(
            project_name=project.project_name,
            client_name=project.client_name,
            industry=project.industry,
            description=project.description,
            discovery_method=project.discovery_method,
            discovery_notes=project.discovery_notes,
            documents_required=project.documents_required,
            timeline=project.timeline,
            team_size=project.team_size,
            priority=project.priority,
            outputs=project.outputs.model_dump(),
        )

        db.add(db_project)
        db.commit()
        db.refresh(db_project)

        return db_project

    @staticmethod
    def list_projects(
        db: Session,
    ) -> list[Project]:
        return db.query(Project).all()

    @staticmethod
    def get_project(
        db: Session,
        project_id: int,
    ) -> Project | None:
        return (
            db.query(Project)
            .filter(Project.id == project_id)
            .first()
        )