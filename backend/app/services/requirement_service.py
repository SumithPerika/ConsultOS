from sqlalchemy.orm import Session

from app.models.requirement import Requirement
from app.schemas.requirement import RequirementUpdate


class RequirementService:

    @staticmethod
    def create(
        db: Session,
        project_id: int,
        knowledge_source_id: int | None,
        title: str,
        description: str,
        requirement_type: str = "functional",
        priority: str = "medium",
        source: str = "manual",
        commit: bool = True,
    ) -> Requirement:

        requirement = Requirement(
            project_id=project_id,
            knowledge_source_id=knowledge_source_id,
            title=title,
            description=description,
            requirement_type=requirement_type,
            priority=priority,
            status="draft",
            source=source,
        )

        db.add(requirement)

        if commit:
            db.commit()
            db.refresh(requirement)

        return requirement

    @staticmethod
    def create_many(
        db: Session,
        project_id: int,
        knowledge_source_id: int | None,
        requirements: list[dict],
        requirement_type: str,
        source: str = "ai",
    ) -> list[Requirement]:

        created: list[Requirement] = []

        for item in requirements:

            requirement = Requirement(
                project_id=project_id,
                knowledge_source_id=knowledge_source_id,
                title=item.get("title", ""),
                description=item.get("description", ""),
                requirement_type=requirement_type,
                priority=item.get("priority", "medium"),
                status="draft",
                source=source,
            )

            db.add(requirement)
            created.append(requirement)

        db.commit()

        for requirement in created:
            db.refresh(requirement)

        return created

    @staticmethod
    def list_by_project(
        db: Session,
        project_id: int,
    ) -> list[Requirement]:

        return (
            db.query(Requirement)
            .filter(
                Requirement.project_id == project_id
            )
            .order_by(Requirement.id)
            .all()
        )

    @staticmethod
    def get(
        db: Session,
        requirement_id: int,
    ) -> Requirement | None:

        return (
            db.query(Requirement)
            .filter(
                Requirement.id == requirement_id
            )
            .first()
        )

    @staticmethod
    def update(
        db: Session,
        requirement: Requirement,
        updates: RequirementUpdate,
    ) -> Requirement:
        payload = updates.model_dump(exclude_unset=True)

        for field, value in payload.items():
            setattr(requirement, field, value)

        db.commit()
        db.refresh(requirement)
        return requirement

    @staticmethod
    def delete(
        db: Session,
        requirement_id: int,
    ) -> bool:

        requirement = (
            db.query(Requirement)
            .filter(
                Requirement.id == requirement_id
            )
            .first()
        )

        if requirement is None:
            return False

        db.delete(requirement)
        db.commit()

        return True

    @staticmethod
    def delete_by_knowledge_source(
        db: Session,
        knowledge_source_id: int,
    ) -> None:

        (
            db.query(Requirement)
            .filter(
                Requirement.knowledge_source_id == knowledge_source_id
            )
            .delete()
        )

        db.commit()
