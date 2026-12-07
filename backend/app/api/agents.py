from fastapi import APIRouter, BackgroundTasks, Depends
from sqlalchemy.orm import Session

from app.api.dependencies import require_project_access
from app.database import SessionLocal, get_db
from app.models.epic import Epic
from app.models.project import Project
from app.models.requirement import Requirement
from app.schemas.workspace import AgentStatusResponse
from app.services.activity_service import ActivityService
from app.services.deliverable_service import DeliverableService
from app.services.epic_generation_service import EpicGenerationService
from app.services.job_service import JobService
from app.services.project_service import ProjectService
from app.workers.deliverable_worker import DeliverableWorker
from app.workflows.discovery_workflow import DiscoveryWorkflow

router = APIRouter(
    prefix="/projects/{project_id}/agents",
    tags=["Agents"],
)

AGENT_CATALOG = [
    {
        "id": "ba",
        "name": "Business Analyst",
        "role": "Discovery & Requirements",
        "detail": "Extracts requirements, runs discovery synthesis, and drafts BRD, PRD & User Stories.",
        "job_prefixes": ("requirement_analysis", "discovery_synthesis", "epic_generation", "deliverable:brd", "deliverable:prd", "deliverable:userStories"),
    },
    {
        "id": "architect",
        "name": "Solution Architect",
        "role": "Architecture & SRS",
        "detail": "Designs system components, data flows, SRS specifications, and deployment topology.",
        "job_prefixes": ("deliverable:srs", "deliverable:architecture"),
    },
    {
        "id": "uiux",
        "name": "UX Specialist",
        "role": "UI Flows & Journeys",
        "detail": "Maps user journeys, screen states, and interactive UI logic flows.",
        "job_prefixes": ("deliverable:uiFlows",),
    },
    {
        "id": "qa",
        "name": "QA Engineer",
        "role": "Test Strategy & Cases",
        "detail": "Builds verification matrices, boundary scenarios, and requirement-linked test cases.",
        "job_prefixes": ("deliverable:testCases",),
    },
]


def _derive_agent_status(
    agent_meta: dict,
    deliverables: list,
    jobs: list,
) -> AgentStatusResponse:
    assigned = [
        item
        for item in deliverables
        if item.assigned_agent == agent_meta["name"] and item.enabled
    ]
    completed_count = sum(1 for item in assigned if item.status == "completed")

    relevant_jobs = [
        job
        for job in jobs
        if job.job_type in agent_meta["job_prefixes"]
    ]
    latest_job = relevant_jobs[0] if relevant_jobs else None

    status = "Idle"
    active_stage = None

    if any(item.status == "running" for item in assigned) or (
        latest_job is not None and latest_job.status == "running"
    ):
        status = "Running"
        active_stage = (
            latest_job.current_stage
            if latest_job and latest_job.status == "running"
            else "Generating deliverables"
        )
    elif any(item.status == "queued" for item in assigned) or (
        latest_job is not None and latest_job.status == "queued"
    ):
        status = "Queued"
        active_stage = "Queued for execution"
    elif any(item.status == "failed" for item in assigned) or (
        latest_job is not None and latest_job.status == "failed"
    ):
        status = "Failed"
        active_stage = latest_job.current_stage if latest_job else "Failed"
    elif (
        (assigned and completed_count == len(assigned))
        or (latest_job is not None and latest_job.status == "completed")
    ):
        status = "Completed"
        active_stage = latest_job.current_stage if latest_job else "Completed"

    return AgentStatusResponse(
        id=agent_meta["id"],
        name=agent_meta["name"],
        role=agent_meta["role"],
        detail=agent_meta["detail"],
        status=status,
        deliverables_completed=completed_count,
        deliverables_total=len(assigned),
        active_job_stage=active_stage,
    )


def _run_pipeline_background(project_id: int) -> None:
    db = SessionLocal()
    try:
        project = ProjectService.get_project(db, project_id)
        if project is None:
            return

        # 1. Run discovery synthesis if project has notes or no requirements yet.
        req_count = (
            db.query(Requirement)
            .filter(Requirement.project_id == project_id)
            .count()
        )
        if req_count == 0 or (project.discovery_notes and project.discovery_notes.strip()):
            try:
                DiscoveryWorkflow.run(db=db, project=project)
            except Exception:
                pass

        # 2. Generate epics if requirements exist and no epics exist yet.
        req_count = (
            db.query(Requirement)
            .filter(Requirement.project_id == project_id)
            .count()
        )
        epic_count = (
            db.query(Epic)
            .filter(Epic.project_id == project_id)
            .count()
        )
        if req_count > 0 and epic_count == 0:
            try:
                EpicGenerationService.generate_for_project(
                    db=db,
                    project_id=project_id,
                )
            except Exception:
                pass

        # 3. Generate all enabled deliverables.
        DeliverableWorker.generate_all_enabled(db=db, project=project)
    finally:
        db.close()


@router.get("", response_model=list[AgentStatusResponse])
def list_agents(
    project_id: int,
    project: Project = Depends(require_project_access),
    db: Session = Depends(get_db),
):
    deliverables = DeliverableService.sync_for_project(db, project)
    jobs = JobService.list_project_jobs(db=db, project_id=project_id)

    return [
        _derive_agent_status(agent_meta, deliverables, jobs)
        for agent_meta in AGENT_CATALOG
    ]


@router.post("/run", response_model=list[AgentStatusResponse])
def run_agent_pipeline(
    project_id: int,
    background_tasks: BackgroundTasks,
    project: Project = Depends(require_project_access),
    db: Session = Depends(get_db),
):
    deliverables = DeliverableService.sync_for_project(db, project)

    for item in deliverables:
        if item.enabled:
            item.status = "queued"
            item.progress = 5
            item.error_message = None

    db.commit()

    ActivityService.record(
        db=db,
        project_id=project_id,
        title="AI agent pipeline started",
        description="Multi-agent orchestration queued discovery, epics, and enabled deliverables.",
        category="agent",
        status="completed",
    )

    background_tasks.add_task(_run_pipeline_background, project_id)
    jobs = JobService.list_project_jobs(db=db, project_id=project_id)

    return [
        _derive_agent_status(agent_meta, deliverables, jobs)
        for agent_meta in AGENT_CATALOG
    ]
