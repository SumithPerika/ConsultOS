import json

from fastapi import APIRouter, BackgroundTasks, Depends, File, Form, HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.ai.client import AIClient
from app.api.dependencies import require_project_access
from app.database import SessionLocal, get_db
from app.models.project import Project
from app.schemas.workspace import AnalysisResultResponse, JobResponse
from app.services.activity_service import ActivityService
from app.services.analysis_result_service import AnalysisResultService
from app.services.job_service import JobService
from app.services.project_service import ProjectService
from app.workflows.discovery_workflow import DiscoveryWorkflow

router = APIRouter(
    prefix="/projects/{project_id}",
    tags=["Discovery"],
)


def _run_discovery_background(project_id: int, job_id: int) -> None:
    db = SessionLocal()
    try:
        project = ProjectService.get_project(db, project_id)
        job = JobService.get(db, job_id)
        if project is not None and job is not None:
            DiscoveryWorkflow.run(db=db, project=project, job=job)
    except Exception:
        pass
    finally:
        db.close()


@router.post("/discovery/run", response_model=JobResponse)
def run_discovery(
    project_id: int,
    background_tasks: BackgroundTasks,
    _project: Project = Depends(require_project_access),
    db: Session = Depends(get_db),
):
    job = JobService.create(
        db=db,
        project_id=project_id,
        job_type="discovery_synthesis",
    )
    background_tasks.add_task(_run_discovery_background, project_id, job.id)
    return job


@router.post("/discovery/voice")
async def capture_voice_discovery(
    project_id: int,
    background_tasks: BackgroundTasks,
    transcript: str | None = Form(default=None),
    run_analysis: bool = Form(default=True),
    audio: UploadFile | None = File(default=None),
    project: Project = Depends(require_project_access),
    db: Session = Depends(get_db),
):

    captured_text = (transcript or "").strip()

    if audio is not None:
        raw_bytes = await audio.read()
        if not raw_bytes:
            raise HTTPException(status_code=400, detail="Uploaded audio file is empty.")

        content_type = audio.content_type or "audio/webm"
        if content_type.startswith("text/"):
            captured_text = raw_bytes.decode("utf-8", errors="ignore").strip()
        else:
            try:
                ai_transcript = AIClient().transcribe_audio(
                    audio_bytes=raw_bytes,
                    mime_type=content_type,
                    project_name=project.project_name,
                )
            except Exception as exc:
                raise HTTPException(
                    status_code=500,
                    detail=f"Audio transcription failed: {exc}",
                ) from exc

            if ai_transcript:
                captured_text = (
                    f"{captured_text}\n\n{ai_transcript}".strip()
                    if captured_text
                    else ai_transcript
                )

    if not captured_text:
        raise HTTPException(
            status_code=400,
            detail="Provide a voice transcript or audio recording.",
        )

    existing_notes = (project.discovery_notes or "").strip()
    project.discovery_notes = (
        f"{existing_notes}\n\n[Voice Note]\n{captured_text}".strip()
        if existing_notes
        else captured_text
    )
    if not project.discovery_method:
        project.discovery_method = "voice"

    db.commit()
    db.refresh(project)

    ActivityService.record(
        db=db,
        project_id=project.id,
        title="Voice discovery captured",
        description="Saved voice transcript to project discovery notes.",
        category="discovery",
        status="completed",
    )

    job_payload = None
    if run_analysis:
        job = JobService.create(
            db=db,
            project_id=project.id,
            job_type="discovery_synthesis",
        )
        background_tasks.add_task(_run_discovery_background, project.id, job.id)
        job_payload = JobResponse.model_validate(job)

    return {
        "transcript": captured_text,
        "discovery_notes": project.discovery_notes,
        "job": job_payload,
    }


@router.get("/analysis", response_model=list[AnalysisResultResponse])
def list_analysis_results(
    project_id: int,
    _project: Project = Depends(require_project_access),
    db: Session = Depends(get_db),
):
    records = AnalysisResultService.list_by_project(db=db, project_id=project_id)

    results: list[AnalysisResultResponse] = []
    for item in records:
        try:
            parsed = json.loads(item.result_json)
        except json.JSONDecodeError:
            parsed = {"raw": item.result_json}

        results.append(
            AnalysisResultResponse(
                id=item.id,
                project_id=item.project_id,
                knowledge_source_id=item.knowledge_source_id,
                analysis_type=item.analysis_type,
                status=item.status,
                result=parsed,
                created_at=item.created_at,
            )
        )

    return results
