from datetime import datetime

from pydantic import BaseModel, ConfigDict


class DeliverableResponse(BaseModel):
    id: int
    project_id: int
    deliverable_key: str
    title: str
    enabled: bool
    status: str
    progress: int
    assigned_agent: str
    content_markdown: str | None = None
    error_message: str | None = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
