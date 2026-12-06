from datetime import datetime

from sqlalchemy.orm import Session

from app.models.job import Job


class JobService:
    @staticmethod
    def create(
        db: Session,
        project_id: int,
        job_type: str,
    ) -> Job:

        job = Job(
            project_id=project_id,
            job_type=job_type,
            status="queued",
            progress=0,
            current_stage="Queued",
        )

        db.add(job)
        db.commit()
        db.refresh(job)

        return job

    @staticmethod
    def update(
        db: Session,
        job: Job,
        *,
        status: str | None = None,
        progress: int | None = None,
        current_stage: str | None = None,
        result: str | None = None,
        error_message: str | None = None,
    ) -> Job:

        if status is not None:
            job.status = status

        if progress is not None:
            job.progress = progress

        if current_stage is not None:
            job.current_stage = current_stage

        if result is not None:
            job.result = result

        if error_message is not None:
            job.error_message = error_message

        if status in ("completed", "failed"):
            job.completed_at = datetime.utcnow()

        db.commit()
        db.refresh(job)

        return job

    @staticmethod
    def complete(
        db: Session,
        job: Job,
        result: str | None = None,
    ) -> Job:
        return JobService.update(
            db=db,
            job=job,
            status="completed",
            progress=100,
            current_stage="Completed",
            result=result,
        )

    @staticmethod
    def fail(
        db: Session,
        job: Job,
        message: str,
    ) -> Job:
        return JobService.update(
            db=db,
            job=job,
            status="failed",
            progress=0,
            current_stage="Failed",
            error_message=message,
        )

    @staticmethod
    def get(
        db: Session,
        job_id: int,
    ) -> Job | None:
        return (
            db.query(Job)
            .filter(Job.id == job_id)
            .first()
        )

    @staticmethod
    def list_project_jobs(
        db: Session,
        project_id: int,
    ) -> list[Job]:
        return (
            db.query(Job)
            .filter(Job.project_id == project_id)
            .order_by(Job.id.desc())
            .all()
        )
