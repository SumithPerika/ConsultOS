from sqlalchemy.orm import Session

from app.models.deliverable import Deliverable
from app.models.project import Project

DELIVERABLE_CATALOG: list[tuple[str, str, str]] = [
    ("brd", "Business Requirements Document", "Business Analyst"),
    ("prd", "Product Requirements Document", "Business Analyst"),
    ("srs", "Software Requirements Specification", "Solution Architect"),
    ("architecture", "Solution Architecture", "Solution Architect"),
    ("userStories", "User Stories", "Business Analyst"),
    ("uiFlows", "UI Flows", "UX Specialist"),
    ("testCases", "Test Cases", "QA Engineer"),
]

DELIVERABLE_META = {
    key: {"title": title, "agent": agent}
    for key, title, agent in DELIVERABLE_CATALOG
}


class DeliverableService:
    @staticmethod
    def sync_for_project(
        db: Session,
        project: Project,
    ) -> list[Deliverable]:
        outputs = project.outputs or {}
        existing = {
            item.deliverable_key: item
            for item in db.query(Deliverable)
            .filter(Deliverable.project_id == project.id)
            .all()
        }

        changed = False
        ordered: list[Deliverable] = []

        for key, title, agent in DELIVERABLE_CATALOG:
            enabled = bool(outputs.get(key, False))
            record = existing.get(key)

            if record is None:
                record = Deliverable(
                    project_id=project.id,
                    deliverable_key=key,
                    title=title,
                    enabled=enabled,
                    status="pending" if enabled else "disabled",
                    progress=0,
                    assigned_agent=agent,
                )
                db.add(record)
                changed = True
            else:
                if record.enabled != enabled:
                    record.enabled = enabled
                    if not enabled and record.status == "pending":
                        record.status = "disabled"
                    elif enabled and record.status == "disabled":
                        record.status = "pending"
                    changed = True

            ordered.append(record)

        if changed:
            db.commit()
            for item in ordered:
                db.refresh(item)

        return ordered

    @staticmethod
    def list_by_project(
        db: Session,
        project: Project,
    ) -> list[Deliverable]:
        return DeliverableService.sync_for_project(db, project)

    @staticmethod
    def get_by_key(
        db: Session,
        project: Project,
        deliverable_key: str,
    ) -> Deliverable | None:
        items = DeliverableService.sync_for_project(db, project)
        for item in items:
            if item.deliverable_key == deliverable_key:
                return item
        return None
