from sqlalchemy.orm import Session

from app.models.requirement import Requirement


class RequirementConsolidationService:

    @staticmethod
    def normalize_title(title: str) -> str:
        """
        Normalize a requirement title so that obvious duplicates
        can be identified.
        """

        if not title:
            return ""

        normalized = title.strip().lower()

        # Normalize common separators
        normalized = normalized.replace("_", " ")
        normalized = normalized.replace("-", " ")

        # Collapse repeated whitespace
        normalized = " ".join(normalized.split())

        return normalized

    @staticmethod
    def consolidate_project(
        db: Session,
        project_id: int,
    ) -> dict:

        requirements = (
            db.query(Requirement)
            .filter(
                Requirement.project_id == project_id
            )
            .order_by(Requirement.id)
            .all()
        )

        if not requirements:
            return {
                "project_id": project_id,
                "before": 0,
                "after": 0,
                "duplicates_removed": 0,
                "groups": [],
            }

        groups: dict[str, list[Requirement]] = {}

        for requirement in requirements:

            key = RequirementConsolidationService.normalize_title(
                requirement.title
            )

            if not key:
                key = f"requirement-{requirement.id}"

            groups.setdefault(key, []).append(requirement)

        duplicate_ids: list[int] = []
        consolidation_groups: list[dict] = []

        for normalized_title, group in groups.items():

            if len(group) <= 1:
                continue

            # Keep the earliest requirement as the canonical record.
            canonical = group[0]

            duplicates = group[1:]

            duplicate_ids.extend(
                requirement.id
                for requirement in duplicates
            )

            # Prefer the highest priority found in the group.
            priority_order = {
                "critical": 4,
                "high": 3,
                "medium": 2,
                "low": 1,
            }

            highest_priority = max(
                group,
                key=lambda requirement: priority_order.get(
                    requirement.priority.lower()
                    if requirement.priority
                    else "medium",
                    0,
                ),
            )

            canonical.priority = highest_priority.priority

            # Merge useful descriptions.
            descriptions: list[str] = []

            for requirement in group:

                description = (
                    requirement.description.strip()
                    if requirement.description
                    else ""
                )

                if description and description not in descriptions:
                    descriptions.append(description)

            canonical.description = "\n\n".join(
                descriptions
            )

            consolidation_groups.append(
                {
                    "canonical_id": canonical.id,
                    "title": canonical.title,
                    "duplicate_ids": [
                        requirement.id
                        for requirement in duplicates
                    ],
                    "count": len(group),
                }
            )

        # Delete duplicates only after all consolidation
        # information has been collected.
        if duplicate_ids:

            (
                db.query(Requirement)
                .filter(
                    Requirement.id.in_(duplicate_ids)
                )
                .delete(
                    synchronize_session=False
                )
            )

        db.commit()

        remaining_count = (
            db.query(Requirement)
            .filter(
                Requirement.project_id == project_id
            )
            .count()
        )

        return {
            "project_id": project_id,
            "before": len(requirements),
            "after": remaining_count,
            "duplicates_removed": len(duplicate_ids),
            "groups": consolidation_groups,
        }