from sqlalchemy.orm import Session

from app.models.document import Document
from app.processing.readers.factory import DocumentReaderFactory
from app.services.activity_service import ActivityService
from app.services.job_service import JobService
from app.services.knowledge_chunk_service import KnowledgeChunkService
from app.services.knowledge_source_service import KnowledgeSourceService
from app.workflows.requirement_workflow import RequirementWorkflow


class DocumentProcessingEngine:

    @staticmethod
    def update_status(
        db: Session,
        document: Document,
        status: str,
        stage: str,
        progress: int,
        error_message: str | None = None,
    ) -> Document:

        document.status = status
        document.processing_stage = stage
        document.progress = progress
        document.error_message = error_message

        db.commit()
        db.refresh(document)

        return document

    @staticmethod
    def process(
        db: Session,
        document: Document,
    ) -> Document:

        try:

            print("\n" + "=" * 80)
            print(f"📄 Processing Document #{document.id}")
            print("=" * 80)

            # -------------------------------------------------
            # Read Document
            # -------------------------------------------------

            DocumentProcessingEngine.update_status(
                db=db,
                document=document,
                status="processing",
                stage="Reading Document",
                progress=20,
            )

            reader = DocumentReaderFactory.get_reader()

            extracted_text = reader.extract_text(
                document.file_path,
            )

            document.text_content = extracted_text

            db.commit()
            db.refresh(document)

            print("✅ Text extracted.")

            # -------------------------------------------------
            # Create Knowledge Source
            # -------------------------------------------------

            DocumentProcessingEngine.update_status(
                db=db,
                document=document,
                status="processing",
                stage="Creating Knowledge Source",
                progress=40,
            )

            knowledge_source = (
                KnowledgeSourceService.create_or_update_from_document(
                    db=db,
                    document=document,
                )
            )

            print(
                f"✅ Knowledge Source Created "
                f"(ID: {knowledge_source.id})"
            )

            # -------------------------------------------------
            # Create Knowledge Chunks
            # -------------------------------------------------

            DocumentProcessingEngine.update_status(
                db=db,
                document=document,
                status="processing",
                stage="Creating Knowledge Chunks",
                progress=60,
            )

            chunks = (
                KnowledgeChunkService.create_or_replace_for_source(
                    db=db,
                    knowledge_source=knowledge_source,
                )
            )

            print(f"✅ Created {len(chunks)} knowledge chunks.")

            # -------------------------------------------------
            # Start Requirement Workflow
            # -------------------------------------------------

            DocumentProcessingEngine.update_status(
                db=db,
                document=document,
                status="processing",
                stage="Running AI Requirement Analysis",
                progress=80,
            )

            print("\n🚀 Starting Requirement Workflow...")

            RequirementWorkflow.run(
                db=db,
                project_id=document.project_id,
                knowledge_source_id=knowledge_source.id,
            )

            print("✅ Requirement Workflow Completed.")

            # -------------------------------------------------
            # Finish
            # -------------------------------------------------

            DocumentProcessingEngine.update_status(
                db=db,
                document=document,
                status="completed",
                stage="Completed",
                progress=100,
            )

            ActivityService.record(
                db=db,
                project_id=document.project_id,
                title="Document analyzed",
                description=(
                    f'Processed "{document.file_name}" into '
                    f"{len(chunks)} knowledge chunk(s)."
                ),
                category="discovery",
                status="completed",
            )

            print("=" * 80)
            print("🎉 Document Processing Completed Successfully")
            print("=" * 80)

            return document

        except Exception as e:

            print("\n❌ DOCUMENT PROCESSING FAILED")
            print(e)

            DocumentProcessingEngine.update_status(
                db=db,
                document=document,
                status="failed",
                stage="Failed",
                progress=0,
                error_message=str(e),
            )

            raise