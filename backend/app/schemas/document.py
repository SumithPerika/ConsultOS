from pydantic import BaseModel


class DocumentResponse(BaseModel):
    id: int
    project_id: int
    file_name: str
    file_path: str
    content_type: str
    size: int
    status: str
    processing_stage: str
    progress: int
    error_message: str | None = None
    text_content: str | None = None

    class Config:
        from_attributes = True