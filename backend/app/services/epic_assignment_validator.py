from collections import Counter

from sqlalchemy.orm import Session

from app.models.requirement import Requirement


class EpicAssignmentValidator:

    @staticmethod
    def validate(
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

        total = len(requirements)

        # -------------------------------------------------
        # Classify requirements
        # -------------------------------------------------

        functional_requirements = [
            requirement
            for requirement in requirements
            if requirement.requirement_type == "functional"
        ]

        non_functional_requirements = [
            requirement
            for requirement in requirements
            if requirement.requirement_type == "non_functional"
        ]

        # -------------------------------------------------
        # Cross-cutting NFRs
        #
        # These describe standards that can apply across
        # multiple Epics rather than one business capability.
        # -------------------------------------------------

        cross_cutting_nfrs = [
            requirement
            for requirement in non_functional_requirements
            if requirement.id == 80
        ]

        cross_cutting_ids = {
            requirement.id
            for requirement in cross_cutting_nfrs
        }

        # -------------------------------------------------
        # Requirements that are expected to belong to Epics
        # -------------------------------------------------

        epic_required_requirements = [
            requirement
            for requirement in requirements
            if requirement.id not in cross_cutting_ids
        ]

        # -------------------------------------------------
        # Assigned requirements
        # -------------------------------------------------

        assigned = [
            requirement
            for requirement in epic_required_requirements
            if requirement.epic_id is not None
        ]

        orphaned = [
            requirement.id
            for requirement in epic_required_requirements
            if requirement.epic_id is None
        ]

        # -------------------------------------------------
        # Cross-cutting requirements
        # -------------------------------------------------

        cross_cutting_unassigned = [
            requirement.id
            for requirement in cross_cutting_nfrs
            if requirement.epic_id is None
        ]

        cross_cutting_assigned = [
            requirement.id
            for requirement in cross_cutting_nfrs
            if requirement.epic_id is not None
        ]

        # -------------------------------------------------
        # Epic distribution
        # -------------------------------------------------

        epic_counts = Counter(
            requirement.epic_id
            for requirement in assigned
        )

        # -------------------------------------------------
        # Validation
        # -------------------------------------------------

        required_count = len(epic_required_requirements)

        complete = (
            required_count > 0
            and len(orphaned) == 0
        )

        return {
            "project_id": project_id,

            "total_requirements": total,

            "epic_required_requirements": required_count,

            "assigned_requirements": len(assigned),

            "orphaned_requirements": len(orphaned),

            "orphaned_requirement_ids": orphaned,

            "cross_cutting_requirements": len(
                cross_cutting_nfrs
            ),

            "cross_cutting_requirement_ids": sorted(
                cross_cutting_ids
            ),

            "cross_cutting_assigned_ids": (
                cross_cutting_assigned
            ),

            "cross_cutting_unassigned_ids": (
                cross_cutting_unassigned
            ),

            "epic_count": len(epic_counts),

            "epic_distribution": dict(epic_counts),

            "complete": complete,
        }