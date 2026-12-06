from sqlalchemy.orm import Session

from app.models.document import Document
from app.models.knowledge_source import KnowledgeSource


class KnowledgeSourceService:
    @staticmethod
    def create_or_update_from_document(
        db: Session,
        document: Document,
    ) -> KnowledgeSource:
        knowledge_source = (
            db.query(KnowledgeSource)
            .filter(KnowledgeSource.document_id == document.id)
            .first()
        )

        if knowledge_source:
            knowledge_source.title = document.file_name
            knowledge_source.raw_content = document.text_content or ""
            knowledge_source.extraction_status = "completed"
        else:
            knowledge_source = KnowledgeSource(
                project_id=document.project_id,
                document_id=document.id,
                title=document.file_name,
                raw_content=document.text_content or "",
                source_type="document",
                extraction_status="completed",
            )

            db.add(knowledge_source)

        db.commit()
        db.refresh(knowledge_source)

        return knowledge_source

    @staticmethod
    def delete_by_document(
        db: Session,
        document_id: int,
    ) -> None:
        knowledge_sources = (
            db.query(KnowledgeSource)
            .filter(KnowledgeSource.document_id == document_id)
            .all()
        )

        for knowledge_source in knowledge_sources:
            db.delete(knowledge_source)

        db.commit()