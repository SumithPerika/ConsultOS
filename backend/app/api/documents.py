from fastapi import APIRouter, BackgroundTasks, Depends, File, Response, UploadFile
from sqlalchemy.orm import Session

from app.api.dependencies import require_project_access
from app.database import SessionLocal, get_db
from app.models.project import Project
from app.schemas.document import DocumentResponse
from app.services.document_service import DocumentService


router = APIRouter(
    prefix="/projects/{project_id}/documents",
    tags=["Documents"],
)


def process_document_background(
    project_id: int,
    document_id: int,
):
    db = SessionLocal()

    try:
        DocumentService.process_document(
            db=db,
            project_id=project_id,
            document_id=document_id,
        )
    finally:
        db.close()


@router.post("", response_model=DocumentResponse)
def upload_document(
    project_id: int,
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    _project: Project = Depends(require_project_access),
    db: Session = Depends(get_db),
):
    document = DocumentService.upload_document(
        db=db,
        project_id=project_id,
        file=file,
    )

    background_tasks.add_task(
        process_document_background,
        project_id,
        document.id,
    )

    return document


@router.get("", response_model=list[DocumentResponse])
def list_documents(
    project_id: int,
    _project: Project = Depends(require_project_access),
    db: Session = Depends(get_db),
):
    return DocumentService.list_documents(
        db=db,
        project_id=project_id,
    )


@router.get("/{document_id}", response_model=DocumentResponse)
def get_document(
    project_id: int,
    document_id: int,
    _project: Project = Depends(require_project_access),
    db: Session = Depends(get_db),
):
    return DocumentService.get_document(
        db=db,
        project_id=project_id,
        document_id=document_id,
    )


@router.post("/{document_id}/process", response_model=DocumentResponse)
def process_document(
    project_id: int,
    document_id: int,
    _project: Project = Depends(require_project_access),
    db: Session = Depends(get_db),
):
    return DocumentService.process_document(
        db=db,
        project_id=project_id,
        document_id=document_id,
    )


@router.delete("/{document_id}", status_code=204)
def delete_document(
    project_id: int,
    document_id: int,
    _project: Project = Depends(require_project_access),
    db: Session = Depends(get_db),
):
    DocumentService.delete_document(
        db=db,
        project_id=project_id,
        document_id=document_id,
    )

    return Response(status_code=204)
