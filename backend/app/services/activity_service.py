from sqlalchemy.orm import Session

from app.models.activity_log import ActivityLog


class ActivityService:
    @staticmethod
    def record(
        db: Session,
        project_id: int,
        title: str,
        description: str,
        category: str = "workspace",
        status: str = "completed",
        commit: bool = True,
    ) -> ActivityLog:
        entry = ActivityLog(
            project_id=project_id,
            title=title,
            description=description,
            category=category,
            status=status,
        )
        db.add(entry)

        if commit:
            db.commit()
            db.refresh(entry)

        return entry

    @staticmethod
    def list_by_project(
        db: Session,
        project_id: int,
        limit: int = 50,
    ) -> list[ActivityLog]:
        return (
            db.query(ActivityLog)
            .filter(ActivityLog.project_id == project_id)
            .order_by(ActivityLog.id.desc())
            .limit(limit)
            .all()
        )
