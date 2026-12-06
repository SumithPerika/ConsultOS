from datetime import datetime

from pydantic import BaseModel


class KnowledgeChunkResponse(BaseModel):
    id: int
    project_id: int
    knowledge_source_id: int
    chunk_index: int
    content: str
    section_title: str | None = None
    character_count: int
    created_at: datetime

    class Config:
        from_attributes = True