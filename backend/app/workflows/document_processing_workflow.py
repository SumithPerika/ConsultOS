from sqlalchemy.orm import Session

from app.models.document import Document
from app.processing.engine import DocumentProcessingEngine
from app.services.job_service import JobService


class DocumentProcessingWorkflow:

    @staticmethod
    def run(
        db: Session,
        document: Document,
    ) -> Document:

        print("\n==============================")
        print("DOCUMENT PROCESSING WORKFLOW")
        print("==============================")

        job = JobService.create(
            db=db,
            project_id=document.project_id,
            job_type="document_processing",
        )

        print(f"Job #{job.id} created.")

        try:

            JobService.update(
                db=db,
                job=job,
                status="running",
                progress=10,
                current_stage="Processing Document",
            )

            processed_document = DocumentProcessingEngine.process(
                db=db,
                document=document,
            )

            JobService.complete(
                db=db,
                job=job,
                result="Document processed successfully.",
            )

            print(f"Job #{job.id} completed.")

            return processed_document

        except Exception as error:

            JobService.fail(
                db=db,
                job=job,
                message=str(error),
            )

            raise