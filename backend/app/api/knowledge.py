from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.dependencies import require_project_access
from app.database import get_db
from app.models.knowledge_chunk import KnowledgeChunk
from app.models.project import Project
from app.schemas.knowledge_chunk import KnowledgeChunkResponse


router = APIRouter(
    prefix="/projects/{project_id}/knowledge",
    tags=["Knowledge"],
)


@router.get(
    "/chunks",
    response_model=list[KnowledgeChunkResponse],
)
def list_project_chunks(
    project_id: int,
    _project: Project = Depends(require_project_access),
    db: Session = Depends(get_db),
):
    return (
        db.query(KnowledgeChunk)
        .filter(KnowledgeChunk.project_id == project_id)
        .order_by(
            KnowledgeChunk.knowledge_source_id,
            KnowledgeChunk.chunk_index,
        )
        .all()
    )


@router.get(
    "/sources/{knowledge_source_id}/chunks",
    response_model=list[KnowledgeChunkResponse],
)
def list_source_chunks(
    project_id: int,
    knowledge_source_id: int,
    _project: Project = Depends(require_project_access),
    db: Session = Depends(get_db),
):
    return (
        db.query(KnowledgeChunk)
        .filter(
            KnowledgeChunk.project_id == project_id,
            KnowledgeChunk.knowledge_source_id == knowledge_source_id,
        )
        .order_by(KnowledgeChunk.chunk_index)
        .all()
    )
