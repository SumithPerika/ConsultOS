from sqlalchemy.orm import Session

from app.models.job import Job
from app.services.analysis_result_service import AnalysisResultService
from app.services.job_service import JobService
from app.services.requirement_service import RequirementService


class DiscoveryWorkflow:
    """
    Central orchestration workflow.

    Current version:
        ✓ updates job progress
        ✓ simulates AI pipeline
        ✓ stores requirements
        ✓ stores analysis

    Future versions will replace the placeholder AI calls with
    OpenAI/Claude/Gemini while keeping this workflow unchanged.
    """

    @staticmethod
    def run(
        db: Session,
        job: Job,
    ) -> Job:

        try:

            # ---------------------------------------------------
            # Stage 1
            # ---------------------------------------------------

            JobService.update(
                db=db,
                job=job,
                status="running",
                progress=10,
                current_stage="Reading Knowledge Base",
            )

            # ---------------------------------------------------
            # Stage 2
            # ---------------------------------------------------

            JobService.update(
                db=db,
                job=job,
                progress=35,
                current_stage="AI Requirement Extraction",
            )

            extracted_requirements = [
                "User authentication",
                "Role based access",
                "Dashboard",
                "Document upload",
                "Reporting",
            ]

            for requirement in extracted_requirements:

                RequirementService.create(
                    db=db,
                    project_id=job.project_id,
                    title=requirement,
                    description=f"Automatically extracted requirement: {requirement}",
                    priority="Medium",
                    category="Functional",
                    source="AI Discovery",
                )

            # ---------------------------------------------------
            # Stage 3
            # ---------------------------------------------------

            JobService.update(
                db=db,
                job=job,
                progress=70,
                current_stage="Generating AI Insights",
            )

            AnalysisResultService.create(
                db=db,
                project_id=job.project_id,
                title="Initial AI Discovery",
                summary=(
                    "ConsultOS analyzed uploaded documents and generated "
                    "an initial requirement set."
                ),
                result_type="summary",
            )

            # ---------------------------------------------------
            # Stage 4
            # ---------------------------------------------------

            JobService.update(
                db=db,
                job=job,
                status="completed",
                progress=100,
                current_stage="Discovery Complete",
                result="Discovery workflow completed successfully.",
            )

            return job

        except Exception as e:

            JobService.update(
                db=db,
                job=job,
                status="failed",
                progress=0,
                current_stage="Failed",
                error_message=str(e),
            )

            raise