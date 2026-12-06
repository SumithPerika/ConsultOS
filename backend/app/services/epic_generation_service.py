from sqlalchemy.orm import Session

from app.ai.client import AIClient
from app.ai.parser import AIResponseParser
from app.ai.prompts import PromptLibrary
from app.models.requirement import Requirement
from app.services.epic_service import EpicService
from app.services.epic_assignment_validator import (
    EpicAssignmentValidator,
)


class EpicGenerationService:

    @staticmethod
    def generate_for_project(
        db: Session,
        project_id: int,
        force: bool = False,
    ) -> dict:

        # -------------------------------------------------
        # Existing Epic protection
        # -------------------------------------------------

        existing_count = EpicService.count_by_project(
            db,
            project_id,
        )

        if existing_count > 0 and not force:
            raise ValueError(
                f"Project {project_id} already has "
                f"{existing_count} Epics. "
                "Use force=True to regenerate."
            )

        # -------------------------------------------------
        # Load consolidated requirements
        # -------------------------------------------------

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
                "epics_created": 0,
                "requirements_assigned": 0,
                "validation": {
                    "complete": False,
                    "reason": "No requirements found.",
                },
                "epics": [],
            }

        print("=" * 80)
        print(f"🚀 Generating Epics for Project #{project_id}")
        print(
            f"📋 Consolidated requirements: "
            f"{len(requirements)}"
        )
        print("=" * 80)

        # -------------------------------------------------
        # Build prompt
        # -------------------------------------------------

        prompt = PromptLibrary.epic_generation_prompt(
            requirements
        )

        # -------------------------------------------------
        # AI request
        # -------------------------------------------------

        ai = AIClient()

        print(
            "🤖 Sending Epic generation prompt "
            "to Gemini..."
        )

        response = ai.generate(prompt)

        print("✅ Gemini response received.")

        # -------------------------------------------------
        # Parse response
        # -------------------------------------------------

        parsed = AIResponseParser.parse_json(response)

        epics_data = parsed.get("epics", [])

        if not isinstance(epics_data, list):
            raise ValueError(
                "AI response 'epics' must be a list."
            )

        if not epics_data:
            raise ValueError(
                "AI returned zero Epics."
            )

        # -------------------------------------------------
        # Validate requirement IDs BEFORE DB changes
        # -------------------------------------------------

        valid_requirement_ids = {
            requirement.id
            for requirement in requirements
        }

        assignments = []
        prepared_epics = []

        assigned_requirement_ids = []

        for item in epics_data:

            title = str(
                item.get("title", "")
            ).strip()

            description = str(
                item.get("description", "")
            ).strip()

            if not title:
                raise ValueError(
                    "AI returned an Epic without a title."
                )

            if not description:
                description = title

            priority = str(
                item.get(
                    "priority",
                    "medium",
                )
            ).strip().lower()

            if priority not in {
                "high",
                "medium",
                "low",
            }:
                priority = "medium"

            confidence = item.get(
                "ai_confidence",
                0,
            )

            try:
                confidence = int(confidence)
            except (
                TypeError,
                ValueError,
            ):
                confidence = 0

            confidence = max(
                0,
                min(100, confidence),
            )

            requirement_ids = item.get(
                "requirement_ids",
                [],
            )

            if not isinstance(
                requirement_ids,
                list,
            ):
                raise ValueError(
                    f"Epic '{title}' has invalid "
                    "'requirement_ids'."
                )

            cleaned_ids = []

            for requirement_id in requirement_ids:

                try:
                    requirement_id = int(
                        requirement_id
                    )
                except (
                    TypeError,
                    ValueError,
                ):
                    raise ValueError(
                        f"Epic '{title}' contains "
                        f"invalid requirement ID: "
                        f"{requirement_id}"
                    )

                if (
                    requirement_id
                    not in valid_requirement_ids
                ):
                    raise ValueError(
                        f"Epic '{title}' references "
                        f"unknown requirement "
                        f"{requirement_id}."
                    )

                cleaned_ids.append(
                    requirement_id
                )

            if not cleaned_ids:
                raise ValueError(
                    f"Epic '{title}' contains no "
                    "requirements."
                )

            prepared_epics.append(
                {
                    "title": title,
                    "description": description,
                    "priority": priority,
                    "ai_confidence": confidence,
                }
            )

            assignments.append(
                cleaned_ids
            )

            assigned_requirement_ids.extend(
                cleaned_ids
            )

        # -------------------------------------------------
        # Validate assignment uniqueness
        # -------------------------------------------------

        duplicates = {
            requirement_id
            for requirement_id in assigned_requirement_ids
            if assigned_requirement_ids.count(
                requirement_id
            ) > 1
        }

        if duplicates:
            raise ValueError(
                "AI assigned requirements to "
                f"multiple Epics: "
                f"{sorted(duplicates)}"
            )

        # -------------------------------------------------
        # Validate complete coverage
        # -------------------------------------------------

        missing = (
            valid_requirement_ids
            - set(assigned_requirement_ids)
        )

        if missing:
            raise ValueError(
                "AI failed to assign all "
                "requirements. Missing IDs: "
                f"{sorted(missing)}"
            )

        # -------------------------------------------------
        # Everything is valid.
        # Now modify the database.
        # -------------------------------------------------

        created_epics = []

        try:

            # If force=True, remove previous Epics.
            if force and existing_count > 0:
                EpicService.delete_by_project(
                    db,
                    project_id,
                )

            # ---------------------------------------------
            # Create Epics
            # ---------------------------------------------

            for epic_data in prepared_epics:

                epic = EpicService.create(
                    db=db,
                    project_id=project_id,
                    title=epic_data["title"],
                    description=epic_data[
                        "description"
                    ],
                    priority=epic_data["priority"],
                    status="draft",
                    ai_confidence=epic_data[
                        "ai_confidence"
                    ],
                    source="ai",
                    commit=False,
                )

                created_epics.append(epic)

            # Flush so Epic IDs exist.
            db.flush()

            # ---------------------------------------------
            # Create assignments
            # ---------------------------------------------

            assignment_payload = []

            for epic, requirement_ids in zip(
                created_epics,
                assignments,
            ):

                for requirement_id in (
                    requirement_ids
                ):
                    assignment_payload.append(
                        {
                            "requirement_id":
                                requirement_id,
                            "epic_id":
                                epic.id,
                        }
                    )

            assigned = (
                EpicService.assign_requirements(
                    db=db,
                    assignments=assignment_payload,
                    commit=False,
                )
            )

            # ---------------------------------------------
            # Commit EVERYTHING together
            # ---------------------------------------------

            db.commit()

        except Exception:
            db.rollback()
            raise

        # -------------------------------------------------
        # Final validation
        # -------------------------------------------------

        validation = (
            EpicAssignmentValidator.validate(
                db,
                project_id,
            )
        )

        if not validation["complete"]:

            # Safety cleanup if final validation fails.
            if created_epics:
                EpicService.delete_by_project(
                    db,
                    project_id,
                )

            raise ValueError(
                "Epic generation failed final "
                "assignment validation: "
                f"{validation}"
            )

        print("=" * 80)
        print(
            f"✅ Epics created: "
            f"{len(created_epics)}"
        )
        print(
            f"🔗 Requirements assigned: "
            f"{assigned}"
        )
        print(
            "✅ All requirements successfully "
            "assigned."
        )
        print("=" * 80)

        return {
            "project_id": project_id,
            "epics_created": len(created_epics),
            "requirements_assigned": assigned,
            "validation": validation,
            "epics": [
                {
                    "id": epic.id,
                    "title": epic.title,
                    "description": epic.description,
                    "priority": epic.priority,
                    "ai_confidence":
                        epic.ai_confidence,
                }
                for epic in created_epics
            ],
        }