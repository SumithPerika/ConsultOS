from pathlib import Path
import shutil

from fastapi import HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.document import Document
from app.services.knowledge_source_service import KnowledgeSourceService
from app.workflows.document_processing_workflow import (
    DocumentProcessingWorkflow,
)

UPLOAD_DIR = Path(settings.UPLOAD_DIR)
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


class DocumentService:
    @staticmethod
    def upload_document(
        db: Session,
        project_id: int,
        file: UploadFile,
    ) -> Document:

        existing = (
            db.query(Document)
            .filter(
                Document.project_id == project_id,
                Document.file_name == file.filename,
            )
            .first()
        )

        if existing:
            raise HTTPException(
                status_code=409,
                detail=f'"{file.filename}" already exists in this project.',
            )

        project_upload_dir = UPLOAD_DIR / f"project_{project_id}"
        project_upload_dir.mkdir(parents=True, exist_ok=True)

        destination = project_upload_dir / file.filename

        with destination.open("wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        document = Document(
            project_id=project_id,
            file_name=file.filename,
            file_path=str(destination),
            content_type=file.content_type or "application/octet-stream",
            size=destination.stat().st_size,
            status="uploaded",
            processing_stage="Uploaded",
            progress=0,
            error_message=None,
            text_content=None,
        )

        db.add(document)
        db.commit()
        db.refresh(document)

        return document

    @staticmethod
    def list_documents(
        db: Session,
        project_id: int,
    ) -> list[Document]:
        return (
            db.query(Document)
            .filter(Document.project_id == project_id)
            .order_by(Document.id.desc())
            .all()
        )

    @staticmethod
    def get_document(
        db: Session,
        project_id: int,
        document_id: int,
    ) -> Document:

        document = (
            db.query(Document)
            .filter(
                Document.id == document_id,
                Document.project_id == project_id,
            )
            .first()
        )

        if document is None:
            raise HTTPException(
                status_code=404,
                detail="Document not found",
            )

        return document

    @staticmethod
    def process_document(
        db: Session,
        project_id: int,
        document_id: int,
    ) -> Document:

        document = DocumentService.get_document(
            db=db,
            project_id=project_id,
            document_id=document_id,
        )

        return DocumentProcessingWorkflow.run(
            db=db,
            document=document,
        )

    @staticmethod
    def delete_document(
        db: Session,
        project_id: int,
        document_id: int,
    ) -> None:

        document = DocumentService.get_document(
            db=db,
            project_id=project_id,
            document_id=document_id,
        )

        KnowledgeSourceService.delete_by_document(
            db=db,
            document_id=document.id,
        )

        file_path = Path(document.file_path)

        if file_path.exists():
            file_path.unlink()

        db.delete(document)
        db.commit()

        parent_directory = file_path.parent

        if (
            parent_directory.exists()
            and parent_directory != UPLOAD_DIR
            and not any(parent_directory.iterdir())
        ):
            parent_directory.rmdir()