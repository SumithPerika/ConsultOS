from sqlalchemy.orm import Session

from app.knowledge.chunker import KnowledgeChunker
from app.models.knowledge_chunk import KnowledgeChunk
from app.models.knowledge_source import KnowledgeSource


class KnowledgeChunkService:
    @staticmethod
    def create_or_replace_for_source(
        db: Session,
        knowledge_source: KnowledgeSource,
    ) -> list[KnowledgeChunk]:
        existing_chunks = (
            db.query(KnowledgeChunk)
            .filter(
                KnowledgeChunk.knowledge_source_id == knowledge_source.id
            )
            .all()
        )

        for existing_chunk in existing_chunks:
            db.delete(existing_chunk)

        chunk_contents = KnowledgeChunker.split_text(
            knowledge_source.raw_content
        )

        chunks: list[KnowledgeChunk] = []

        for index, content in enumerate(chunk_contents):
            chunk = KnowledgeChunk(
                project_id=knowledge_source.project_id,
                knowledge_source_id=knowledge_source.id,
                chunk_index=index,
                content=content,
                section_title=None,
                character_count=len(content),
            )

            db.add(chunk)
            chunks.append(chunk)

        db.commit()

        for chunk in chunks:
            db.refresh(chunk)

        return chunks