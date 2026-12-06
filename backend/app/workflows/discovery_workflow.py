from sqlalchemy.orm import Session

from app.ai.client import AIClient
from app.ai.parser import AIResponseParser
from app.ai.prompts import PromptLibrary
from app.models.job import Job
from app.models.knowledge_chunk import KnowledgeChunk
from app.models.project import Project
from app.models.requirement import Requirement
from app.services.activity_service import ActivityService
from app.services.analysis_result_service import AnalysisResultService
from app.services.job_service import JobService
from app.services.requirement_service import RequirementService


class DiscoveryWorkflow:
    """
    Runs AI discovery synthesis over project metadata, discovery notes,
    and uploaded knowledge chunks via Gemini.
    """

    @staticmethod
    def run(
        db: Session,
        project: Project,
        job: Job | None = None,
    ) -> Job:
        if job is None:
            job = JobService.create(
                db=db,
                project_id=project.id,
                job_type="discovery_synthesis",
            )

        try:
            JobService.update(
                db=db,
                job=job,
                status="running",
                progress=15,
                current_stage="Loading Project Knowledge",
            )

            chunks = (
                db.query(KnowledgeChunk)
                .filter(KnowledgeChunk.project_id == project.id)
                .order_by(KnowledgeChunk.knowledge_source_id, KnowledgeChunk.chunk_index)
                .limit(20)
                .all()
            )
            existing_requirements = (
                db.query(Requirement)
                .filter(Requirement.project_id == project.id)
                .order_by(Requirement.id)
                .all()
            )

            context_text = "\n\n---\n\n".join(
                chunk.content for chunk in chunks
            )

            JobService.update(
                db=db,
                job=job,
                progress=45,
                current_stage="Running AI Discovery Analysis",
            )

            prompt = PromptLibrary.discovery_synthesis_prompt(
                project=project,
                context_text=context_text,
                existing_requirements=existing_requirements,
            )
            raw_response = AIClient().generate(prompt)
            parsed = AIResponseParser.parse_json(raw_response)

            JobService.update(
                db=db,
                job=job,
                progress=75,
                current_stage="Saving Insights & Requirements",
            )

            existing_titles = {
                req.title.strip().lower()
                for req in existing_requirements
            }

            new_requirements = []
            for item in AIResponseParser.ensure_list(parsed, "requirements"):
                if not isinstance(item, dict):
                    continue
                title = str(item.get("title", "")).strip()
                description = str(item.get("description", "")).strip()
                if not title or title.lower() in existing_titles:
                    continue
                req_type = str(item.get("requirement_type", "functional")).strip().lower()
                if req_type not in {"functional", "non_functional"}:
                    req_type = "functional"
                priority = str(item.get("priority", "medium")).strip().lower()
                if priority not in {"high", "medium", "low"}:
                    priority = "medium"

                created = RequirementService.create(
                    db=db,
                    project_id=project.id,
                    knowledge_source_id=None,
                    title=title,
                    description=description or title,
                    requirement_type=req_type,
                    priority=priority,
                    source="ai",
                )
                new_requirements.append(created)
                existing_titles.add(title.lower())

            AnalysisResultService.create(
                db=db,
                project_id=project.id,
                knowledge_source_id=(
                    chunks[0].knowledge_source_id if chunks else None
                ),
                analysis_type="discovery_synthesis",
                result_data={
                    "project_summary": AIResponseParser.ensure_string(
                        parsed,
                        "project_summary",
                    ),
                    "insights": AIResponseParser.ensure_list(parsed, "insights"),
                    "clarification_questions": AIResponseParser.ensure_list(
                        parsed,
                        "clarification_questions",
                    ),
                    "requirements_added": len(new_requirements),
                },
            )

            ActivityService.record(
                db=db,
                project_id=project.id,
                title="AI Discovery synthesis completed",
                description=(
                    f"Generated insights, clarification questions, and "
                    f"{len(new_requirements)} new requirement(s)."
                ),
                category="discovery",
                status="completed",
            )

            JobService.update(
                db=db,
                job=job,
                status="completed",
                progress=100,
                current_stage="Discovery Complete",
                result=(
                    f"Discovery completed. Added {len(new_requirements)} "
                    f"new requirement(s)."
                ),
            )

            return job

        except Exception as exc:
            JobService.update(
                db=db,
                job=job,
                status="failed",
                progress=0,
                current_stage="Discovery Failed",
                error_message=str(exc),
            )
            raise
