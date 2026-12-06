import json
from typing import Any

from sqlalchemy.orm import Session

from app.models.analysis_result import AnalysisResult


class AnalysisResultService:
    @staticmethod
    def create(
        db: Session,
        project_id: int,
        analysis_type: str,
        result_data: dict[str, Any] | str,
        knowledge_source_id: int | None = None,
        status: str = "completed",
    ) -> AnalysisResult:
        serialized = (
            result_data
            if isinstance(result_data, str)
            else json.dumps(result_data)
        )

        record = AnalysisResult(
            project_id=project_id,
            knowledge_source_id=knowledge_source_id,
            analysis_type=analysis_type,
            result_json=serialized,
            status=status,
        )
        db.add(record)
        db.commit()
        db.refresh(record)
        return record

    @staticmethod
    def list_by_project(
        db: Session,
        project_id: int,
    ) -> list[AnalysisResult]:
        return (
            db.query(AnalysisResult)
            .filter(AnalysisResult.project_id == project_id)
            .order_by(AnalysisResult.id.desc())
            .all()
        )
