from sqlalchemy.orm import Session

from app.models.epic import Epic
from app.models.requirement import Requirement


class EpicService:

    @staticmethod
    def create(
        db: Session,
        project_id: int,
        title: str,
        description: str,
        priority: str = "medium",
        status: str = "draft",
        ai_confidence: int = 0,
        source: str = "ai",
        commit: bool = True,
    ) -> Epic:

        epic = Epic(
            project_id=project_id,
            title=title,
            description=description,
            priority=priority,
            status=status,
            ai_confidence=ai_confidence,
            source=source,
        )

        db.add(epic)

        if commit:
            db.commit()
            db.refresh(epic)

        return epic

    @staticmethod
    def create_many(
        db: Session,
        project_id: int,
        epics: list[dict],
        source: str = "ai",
    ) -> list[Epic]:

        created: list[Epic] = []

        for item in epics:

            title = str(
                item.get("title", "")
            ).strip()

            description = str(
                item.get("description", "")
            ).strip()

            if not title:
                continue

            if not description:
                description = title

            priority = str(
                item.get("priority", "medium")
            ).strip().lower()

            status = str(
                item.get("status", "draft")
            ).strip().lower()

            confidence = item.get(
                "ai_confidence",
                item.get("confidence", 0),
            )

            try:
                confidence = int(confidence)
            except (TypeError, ValueError):
                confidence = 0

            confidence = max(
                0,
                min(100, confidence),
            )

            epic = Epic(
                project_id=project_id,
                title=title,
                description=description,
                priority=priority,
                status=status,
                ai_confidence=confidence,
                source=source,
            )

            db.add(epic)
            created.append(epic)

        db.commit()

        for epic in created:
            db.refresh(epic)

        return created

    @staticmethod
    def list_by_project(
        db: Session,
        project_id: int,
    ) -> list[Epic]:

        return (
            db.query(Epic)
            .filter(
                Epic.project_id == project_id
            )
            .order_by(Epic.id)
            .all()
        )

    @staticmethod
    def get(
        db: Session,
        epic_id: int,
    ) -> Epic | None:

        return (
            db.query(Epic)
            .filter(
                Epic.id == epic_id
            )
            .first()
        )

    @staticmethod
    def get_with_requirements(
        db: Session,
        epic_id: int,
    ) -> Epic | None:

        return (
            db.query(Epic)
            .filter(
                Epic.id == epic_id
            )
            .first()
        )

    @staticmethod
    def find_by_title(
        db: Session,
        project_id: int,
        title: str,
    ) -> Epic | None:

        normalized_title = (
            title.strip().lower()
        )

        epics = (
            db.query(Epic)
            .filter(
                Epic.project_id == project_id
            )
            .all()
        )

        for epic in epics:

            if (
                epic.title.strip().lower()
                == normalized_title
            ):
                return epic

        return None

    @staticmethod
    def assign_requirement(
        db: Session,
        requirement_id: int,
        epic_id: int,
        commit: bool = True,
    ) -> Requirement | None:

        requirement = (
            db.query(Requirement)
            .filter(
                Requirement.id == requirement_id
            )
            .first()
        )

        if requirement is None:
            return None

        epic = (
            db.query(Epic)
            .filter(
                Epic.id == epic_id
            )
            .first()
        )

        if epic is None:
            raise ValueError(
                f"Epic {epic_id} does not exist."
            )

        if requirement.project_id != epic.project_id:
            raise ValueError(
                "Requirement and Epic must belong "
                "to the same project."
            )

        requirement.epic_id = epic_id

        if commit:
            db.commit()
            db.refresh(requirement)

        return requirement

    @staticmethod
    def assign_requirements(
        db: Session,
        assignments: list[dict],
        commit: bool = True,
    ) -> int:

        assigned = 0

        for assignment in assignments:

            requirement_id = assignment.get(
                "requirement_id"
            )

            epic_id = assignment.get(
                "epic_id"
            )

            if (
                requirement_id is None
                or epic_id is None
            ):
                continue

            requirement = (
                db.query(Requirement)
                .filter(
                    Requirement.id == requirement_id
                )
                .first()
            )

            if requirement is None:
                continue

            epic = (
                db.query(Epic)
                .filter(
                    Epic.id == epic_id
                )
                .first()
            )

            if epic is None:
                continue

            if (
                requirement.project_id
                != epic.project_id
            ):
                continue

            requirement.epic_id = epic_id
            assigned += 1

        if commit:
            db.commit()

        return assigned

    @staticmethod
    def list_requirements(
        db: Session,
        epic_id: int,
    ) -> list[Requirement]:

        return (
            db.query(Requirement)
            .filter(
                Requirement.epic_id == epic_id
            )
            .order_by(Requirement.id)
            .all()
        )

    @staticmethod
    def delete(
        db: Session,
        epic_id: int,
    ) -> bool:

        epic = (
            db.query(Epic)
            .filter(
                Epic.id == epic_id
            )
            .first()
        )

        if epic is None:
            return False

        requirements = (
            db.query(Requirement)
            .filter(
                Requirement.epic_id == epic_id
            )
            .all()
        )

        for requirement in requirements:
            requirement.epic_id = None

        db.delete(epic)
        db.commit()

        return True

    @staticmethod
    def delete_by_project(
        db: Session,
        project_id: int,
    ) -> int:

        epics = (
            db.query(Epic)
            .filter(
                Epic.project_id == project_id
            )
            .all()
        )

        if not epics:
            return 0

        epic_ids = [
            epic.id
            for epic in epics
        ]

        (
            db.query(Requirement)
            .filter(
                Requirement.epic_id.in_(epic_ids)
            )
            .update(
                {
                    Requirement.epic_id: None
                },
                synchronize_session=False,
            )
        )

        deleted = len(epics)

        for epic in epics:
            db.delete(epic)

        db.commit()

        return deleted

    @staticmethod
    def count_by_project(
        db: Session,
        project_id: int,
    ) -> int:

        return (
            db.query(Epic)
            .filter(
                Epic.project_id == project_id
            )
            .count()
        )

    @staticmethod
    def count_requirements(
        db: Session,
        epic_id: int,
    ) -> int:

        return (
            db.query(Requirement)
            .filter(
                Requirement.epic_id == epic_id
            )
            .count()
        )