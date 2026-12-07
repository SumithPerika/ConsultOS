# backend/app/services/project_service.py

from pathlib import Path
import shutil

from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.activity_log import ActivityLog
from app.models.analysis_result import AnalysisResult
from app.models.deliverable import Deliverable
from app.models.document import Document
from app.models.epic import Epic
from app.models.job import Job
from app.models.knowledge_chunk import KnowledgeChunk
from app.models.knowledge_source import KnowledgeSource
from app.models.project import Project
from app.models.requirement import Requirement
from app.schemas.project import ProjectCreate, ProjectUpdate
from app.services.activity_service import ActivityService
from app.services.deliverable_service import DeliverableService


class ProjectService:
    @staticmethod
    def create_project(
        db: Session,
        project: ProjectCreate,
        owner_id: int | None = None,
    ) -> Project:
        db_project = Project(
            owner_id=owner_id,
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

        DeliverableService.sync_for_project(db, db_project)
        ActivityService.record(
            db=db,
            project_id=db_project.id,
            title="Project workspace initialized",
            description=(
                f"Workspace created for {db_project.project_name} "
                f"({db_project.client_name})."
            ),
            category="workspace",
            status="completed",
        )

        return db_project

    @staticmethod
    def list_projects(
        db: Session,
        owner_id: int | None = None,
    ) -> list[Project]:
        query = db.query(Project)
        if owner_id is not None:
            query = query.filter(Project.owner_id == owner_id)
        return query.order_by(Project.id.desc()).all()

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

    @staticmethod
    def update_project(
        db: Session,
        project_id: int,
        updates: ProjectUpdate,
    ) -> Project | None:
        db_project = ProjectService.get_project(db, project_id)
        if db_project is None:
            return None

        payload = updates.model_dump(exclude_unset=True)
        for field, value in payload.items():
            setattr(db_project, field, value)

        db.commit()
        db.refresh(db_project)

        if "outputs" in payload:
            DeliverableService.sync_for_project(db, db_project)

        ActivityService.record(
            db=db,
            project_id=db_project.id,
            title="Project configuration updated",
            description="Project settings or deliverable targets were updated.",
            category="workspace",
            status="completed",
        )

        return db_project

    @staticmethod
    def delete_project(
        db: Session,
        project_id: int,
    ) -> bool:
        db_project = ProjectService.get_project(db, project_id)
        if db_project is None:
            return False

        # Delete dependent records in FK-safe order.
        for model in (
            ActivityLog,
            Deliverable,
            AnalysisResult,
            Job,
            Requirement,
            Epic,
            KnowledgeChunk,
            KnowledgeSource,
            Document,
        ):
            (
                db.query(model)
                .filter(model.project_id == project_id)
                .delete(synchronize_session=False)
            )

        db.delete(db_project)
        db.commit()

        project_upload_dir = Path(settings.UPLOAD_DIR) / f"project_{project_id}"
        if project_upload_dir.exists():
            shutil.rmtree(project_upload_dir, ignore_errors=True)

        return True
