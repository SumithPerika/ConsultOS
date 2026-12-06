from sqlalchemy.orm import Session

from app.ai.client import AIClient
from app.ai.prompts import PromptLibrary
from app.models.deliverable import Deliverable
from app.models.epic import Epic
from app.models.project import Project
from app.models.requirement import Requirement
from app.services.activity_service import ActivityService
from app.services.deliverable_service import DeliverableService
from app.services.job_service import JobService


class DeliverableWorker:
    @staticmethod
    def generate_deliverable(
        db: Session,
        project: Project,
        deliverable_key: str,
    ) -> Deliverable:
        deliverable = DeliverableService.get_by_key(
            db,
            project,
            deliverable_key,
        )
        if deliverable is None:
            raise ValueError(f"Unknown deliverable key: {deliverable_key}")

        job = JobService.create(
            db=db,
            project_id=project.id,
            job_type=f"deliverable:{deliverable_key}",
        )

        try:
            deliverable.status = "running"
            deliverable.progress = 20
            deliverable.error_message = None
            db.commit()

            JobService.update(
                db=db,
                job=job,
                status="running",
                progress=25,
                current_stage=(
                    f"{deliverable.assigned_agent}: Drafting {deliverable.title}"
                ),
            )

            requirements = (
                db.query(Requirement)
                .filter(Requirement.project_id == project.id)
                .order_by(Requirement.id)
                .all()
            )
            epics = (
                db.query(Epic)
                .filter(Epic.project_id == project.id)
                .order_by(Epic.id)
                .all()
            )

            prompt = PromptLibrary.deliverable_generation_prompt(
                project=project,
                deliverable_key=deliverable.deliverable_key,
                deliverable_title=deliverable.title,
                assigned_agent=deliverable.assigned_agent,
                requirements=requirements,
                epics=epics,
            )

            deliverable.progress = 60
            db.commit()

            JobService.update(
                db=db,
                job=job,
                progress=65,
                current_stage=(
                    f"{deliverable.assigned_agent}: Synthesizing {deliverable.title}"
                ),
            )

            content = AIClient().generate(prompt)
            if not content:
                raise ValueError("AI returned empty deliverable content.")

            deliverable.content_markdown = content
            deliverable.status = "completed"
            deliverable.progress = 100
            deliverable.error_message = None
            db.commit()
            db.refresh(deliverable)

            JobService.update(
                db=db,
                job=job,
                status="completed",
                progress=100,
                current_stage=f"{deliverable.title} Completed",
                result=f"Generated {len(content)} characters.",
            )

            ActivityService.record(
                db=db,
                project_id=project.id,
                title=f"{deliverable.title} generated",
                description=(
                    f"{deliverable.assigned_agent} generated {deliverable.title}."
                ),
                category="deliverable",
                status="completed",
            )

            return deliverable

        except Exception as exc:
            deliverable.status = "failed"
            deliverable.progress = 0
            deliverable.error_message = str(exc)
            db.commit()
            db.refresh(deliverable)

            JobService.update(
                db=db,
                job=job,
                status="failed",
                progress=0,
                current_stage=f"{deliverable.title} Failed",
                error_message=str(exc),
            )
            raise

    @staticmethod
    def generate_all_enabled(
        db: Session,
        project: Project,
    ) -> list[Deliverable]:
        deliverables = DeliverableService.sync_for_project(db, project)
        enabled_items = [item for item in deliverables if item.enabled]

        results: list[Deliverable] = []
        for item in enabled_items:
            try:
                generated = DeliverableWorker.generate_deliverable(
                    db=db,
                    project=project,
                    deliverable_key=item.deliverable_key,
                )
                results.append(generated)
            except Exception:
                # Keep generating remaining enabled deliverables; failure is recorded on the item/job.
                db.refresh(item)
                results.append(item)

        return results
