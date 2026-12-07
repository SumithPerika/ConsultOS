import json
import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

import app.models  # noqa: F401
from app.database import Base, get_db
from app.main import app
from app.models.project import Project


class ConsultOSApiTests(unittest.TestCase):
    def setUp(self) -> None:
        self.engine = create_engine(
            "sqlite:///:memory:",
            connect_args={"check_same_thread": False},
            poolclass=StaticPool,
        )
        Base.metadata.create_all(bind=self.engine)
        self.SessionTesting = sessionmaker(
            autocommit=False,
            autoflush=False,
            bind=self.engine,
        )

        def override_get_db():
            db = self.SessionTesting()
            try:
                yield db
            finally:
                db.close()

        app.dependency_overrides[get_db] = override_get_db
        self.client = TestClient(app)

    def tearDown(self) -> None:
        app.dependency_overrides.clear()
        Base.metadata.drop_all(bind=self.engine)
        self.engine.dispose()

    def _create_sample_project(self) -> dict:
        payload = {
            "project_name": "Alpha Workspace",
            "client_name": "Acme Corp",
            "industry": "FinTech",
            "description": "Modernize client onboarding and reporting.",
            "discovery_method": "manual",
            "discovery_notes": "Focus on KYC and audit trail.",
            "documents_required": ["BRD", "PRD"],
            "timeline": "2m",
            "team_size": 5,
            "priority": "high",
            "outputs": {
                "brd": True,
                "prd": True,
                "srs": False,
                "architecture": True,
                "userStories": False,
                "uiFlows": False,
                "testCases": True,
            },
        }
        response = self.client.post("/api/v1/projects", json=payload)
        self.assertEqual(response.status_code, 200)
        return response.json()

    def test_health_endpoint(self) -> None:
        response = self.client.get("/health")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["status"], "healthy")

    def test_project_crud_and_legacy_null_fields(self) -> None:
        created = self._create_sample_project()
        project_id = created["id"]
        self.assertEqual(created["project_name"], "Alpha Workspace")
        self.assertTrue(created["outputs"]["brd"])

        # Insert legacy row with NULL documents_required and outputs
        db = self.SessionTesting()
        legacy = Project(
            project_name="Legacy Project",
            client_name="Legacy Client",
            industry="SaaS",
            description="Pre-migration project",
            documents_required=None,
            outputs=None,
        )
        db.add(legacy)
        db.commit()
        db.refresh(legacy)
        legacy_id = legacy.id
        db.close()

        legacy_res = self.client.get(f"/api/v1/projects/{legacy_id}")
        self.assertEqual(legacy_res.status_code, 200)
        self.assertEqual(legacy_res.json()["documents_required"], [])
        self.assertFalse(legacy_res.json()["outputs"]["brd"])

        # Update project
        patch_res = self.client.patch(
            f"/api/v1/projects/{project_id}",
            json={"priority": "critical", "team_size": 8},
        )
        self.assertEqual(patch_res.status_code, 200)
        self.assertEqual(patch_res.json()["priority"], "critical")
        self.assertEqual(patch_res.json()["team_size"], 8)

        # Delete project
        del_res = self.client.delete(f"/api/v1/projects/{project_id}")
        self.assertEqual(del_res.status_code, 204)
        self.assertEqual(
            self.client.get(f"/api/v1/projects/{project_id}").status_code,
            404,
        )

    def test_requirements_crud_and_epic_generation(self) -> None:
        project = self._create_sample_project()
        project_id = project["id"]

        req_res = self.client.post(
            f"/api/v1/projects/{project_id}/requirements",
            json={
                "title": "KYC Verification",
                "description": "Verify customer identity documents.",
                "requirement_type": "functional",
                "priority": "high",
            },
        )
        self.assertEqual(req_res.status_code, 200)
        req_id = req_res.json()["id"]

        patch_res = self.client.patch(
            f"/api/v1/projects/{project_id}/requirements/{req_id}",
            json={"status": "approved"},
        )
        self.assertEqual(patch_res.status_code, 200)
        self.assertEqual(patch_res.json()["status"], "approved")

        ai_epics_json = json.dumps(
            {
                "epics": [
                    {
                        "title": "Customer Onboarding & Compliance",
                        "description": "Handle identity verification and compliance checks.",
                        "priority": "High",
                        "ai_confidence": 92,
                        "requirement_ids": [req_id],
                    }
                ]
            }
        )
        with patch("app.services.epic_generation_service.AIClient") as mock_ai:
            mock_ai.return_value.generate.return_value = ai_epics_json
            gen_res = self.client.post(
                f"/api/v1/projects/{project_id}/epics/generate",
                json={"force": False},
            )

        self.assertEqual(gen_res.status_code, 200)
        self.assertEqual(gen_res.json()["epics_created"], 1)

        epics_res = self.client.get(f"/api/v1/projects/{project_id}/epics")
        self.assertEqual(epics_res.status_code, 200)
        self.assertEqual(len(epics_res.json()), 1)
        epic_id = epics_res.json()[0]["id"]

        epic_reqs_res = self.client.get(
            f"/api/v1/projects/{project_id}/epics/{epic_id}/requirements"
        )
        self.assertEqual(epic_reqs_res.status_code, 200)
        self.assertEqual(len(epic_reqs_res.json()), 1)

        del_res = self.client.delete(
            f"/api/v1/projects/{project_id}/requirements/{req_id}"
        )
        self.assertEqual(del_res.status_code, 204)

    def test_deliverables_discovery_agents_jobs_and_activity(self) -> None:
        project = self._create_sample_project()
        project_id = project["id"]

        deliverables_res = self.client.get(
            f"/api/v1/projects/{project_id}/deliverables"
        )
        self.assertEqual(deliverables_res.status_code, 200)
        self.assertEqual(len(deliverables_res.json()), 7)

        with patch("app.workers.deliverable_worker.AIClient") as mock_ai:
            mock_ai.return_value.generate.return_value = "# BRD\n\nGenerated content."
            gen_brd = self.client.post(
                f"/api/v1/projects/{project_id}/deliverables/brd/generate"
            )
        self.assertEqual(gen_brd.status_code, 200)
        self.assertEqual(gen_brd.json()["status"], "completed")
        self.assertIn("# BRD", gen_brd.json()["content_markdown"])

        discovery_json = json.dumps(
            {
                "project_summary": "Alpha discovery summary.",
                "insights": [
                    {
                        "type": "Risk",
                        "title": "KYC API latency",
                        "description": "External vendor SLA not defined.",
                    }
                ],
                "clarification_questions": [
                    {
                        "question": "Which KYC vendor is preferred?",
                        "rationale": "Impacts integration timeline.",
                    }
                ],
                "requirements": [
                    {
                        "title": "Audit Logging",
                        "description": "Record all onboarding events.",
                        "requirement_type": "non_functional",
                        "priority": "high",
                    }
                ],
            }
        )
        # Run DiscoveryWorkflow directly with testing session to test synchronously
        from app.workflows.discovery_workflow import DiscoveryWorkflow
        from app.services.project_service import ProjectService

        db = self.SessionTesting()
        proj_obj = ProjectService.get_project(db, project_id)
        with patch("app.workflows.discovery_workflow.AIClient") as mock_ai:
            mock_ai.return_value.generate.return_value = discovery_json
            job = DiscoveryWorkflow.run(db=db, project=proj_obj)
            self.assertEqual(job.status, "completed")
        db.close()

        analysis_res = self.client.get(
            f"/api/v1/projects/{project_id}/analysis"
        )
        self.assertEqual(analysis_res.status_code, 200)
        self.assertEqual(len(analysis_res.json()), 1)
        self.assertEqual(
            analysis_res.json()[0]["result"]["insights"][0]["title"],
            "KYC API latency",
        )

        agents_res = self.client.get(f"/api/v1/projects/{project_id}/agents")
        self.assertEqual(agents_res.status_code, 200)
        self.assertEqual(len(agents_res.json()), 4)

        jobs_res = self.client.get(f"/api/v1/projects/{project_id}/jobs")
        self.assertEqual(jobs_res.status_code, 200)
        self.assertGreaterEqual(len(jobs_res.json()), 2)

        activity_res = self.client.get(
            f"/api/v1/projects/{project_id}/activity"
        )
        self.assertEqual(activity_res.status_code, 200)
        self.assertGreaterEqual(len(activity_res.json()), 3)

    def test_auth_flow_and_project_ownership(self) -> None:
        reg = self.client.post(
            "/api/v1/auth/register",
            json={
                "email": "alice@example.com",
                "full_name": "Alice Consultant",
                "password": "password123",
            },
        )
        self.assertEqual(reg.status_code, 200)
        token_alice = reg.json()["access_token"]
        alice_id = reg.json()["user"]["id"]

        # Duplicate registration rejected
        dup = self.client.post(
            "/api/v1/auth/register",
            json={
                "email": "alice@example.com",
                "full_name": "Alice Duplicate",
                "password": "password123",
            },
        )
        self.assertEqual(dup.status_code, 409)

        # Login + /me
        login = self.client.post(
            "/api/v1/auth/login",
            json={"email": "alice@example.com", "password": "password123"},
        )
        self.assertEqual(login.status_code, 200)

        me = self.client.get(
            "/api/v1/auth/me",
            headers={"Authorization": f"Bearer {token_alice}"},
        )
        self.assertEqual(me.status_code, 200)
        self.assertEqual(me.json()["email"], "alice@example.com")

        # Register Bob
        bob_res = self.client.post(
            "/api/v1/auth/register",
            json={
                "email": "bob@example.com",
                "full_name": "Bob Reviewer",
                "password": "password123",
            },
        )
        token_bob = bob_res.json()["access_token"]

        # Create project as Alice
        create_res = self.client.post(
            "/api/v1/projects",
            headers={"Authorization": f"Bearer {token_alice}"},
            json={
                "project_name": "Owned Project",
                "client_name": "Alice Client",
                "industry": "AI",
                "description": "Owned workspace",
            },
        )
        self.assertEqual(create_res.status_code, 200)
        owned_id = create_res.json()["id"]
        self.assertEqual(create_res.json()["owner_id"], alice_id)

        # Enforce AUTH_REQUIRED=True across projects and sub-routers
        with patch("app.api.projects.settings.AUTH_REQUIRED", True), patch(
            "app.api.dependencies.settings.AUTH_REQUIRED", True
        ):
            protected_paths = [
                f"/api/v1/projects/{owned_id}",
                f"/api/v1/projects/{owned_id}/deliverables",
                f"/api/v1/projects/{owned_id}/agents",
                f"/api/v1/projects/{owned_id}/jobs",
                f"/api/v1/projects/{owned_id}/activity",
                f"/api/v1/projects/{owned_id}/documents",
                f"/api/v1/projects/{owned_id}/knowledge/chunks",
                f"/api/v1/projects/{owned_id}/epics",
                f"/api/v1/projects/{owned_id}/requirements",
                f"/api/v1/projects/{owned_id}/analysis",
            ]
            for path in protected_paths:
                self.assertEqual(self.client.get(path).status_code, 401, path)
                self.assertEqual(
                    self.client.get(
                        path,
                        headers={"Authorization": f"Bearer {token_bob}"},
                    ).status_code,
                    403,
                    path,
                )
                self.assertEqual(
                    self.client.get(
                        path,
                        headers={"Authorization": f"Bearer {token_alice}"},
                    ).status_code,
                    200,
                    path,
                )

    def test_txt_reader_and_cors_config(self) -> None:
        import tempfile
        from pathlib import Path
        from app.core.config import Settings
        from app.processing.readers.docling_reader import DoclingReader

        cfg = Settings(CORS_ORIGINS="https://app.example.com, https://admin.example.com")
        self.assertEqual(
            cfg.cors_origins_list,
            ["https://app.example.com", "https://admin.example.com"],
        )

        with tempfile.TemporaryDirectory() as tmpdir:
            sample_txt = Path(tmpdir) / "notes.txt"
            sample_txt.write_text("Stakeholder requirement: SSO login.", encoding="utf-8")
            extracted = DoclingReader().extract_text(str(sample_txt))
            self.assertIn("SSO login", extracted)

    def test_voice_discovery_capture_and_transcription(self) -> None:
        project = self._create_sample_project()
        project_id = project["id"]

        # Text transcript capture (run_analysis=False to avoid background task touching closed SQLite)
        res_text = self.client.post(
            f"/api/v1/projects/{project_id}/discovery/voice",
            data={
                "transcript": "Stakeholders need SSO and SOC2 audit exports.",
                "run_analysis": "false",
            },
        )
        self.assertEqual(res_text.status_code, 200)
        self.assertIn("SOC2 audit exports", res_text.json()["discovery_notes"])

        # Audio upload transcription via mocked AIClient.transcribe_audio
        with patch("app.api.discovery.AIClient") as mock_ai:
            mock_ai.return_value.transcribe_audio.return_value = (
                "Transcribed audio requirement: real-time SLA dashboard."
            )
            res_audio = self.client.post(
                f"/api/v1/projects/{project_id}/discovery/voice",
                data={"run_analysis": "false"},
                files={
                    "audio": ("meeting.webm", b"fake-audio-bytes", "audio/webm"),
                },
            )
        self.assertEqual(res_audio.status_code, 200)
        self.assertIn(
            "real-time SLA dashboard",
            res_audio.json()["discovery_notes"],
        )


if __name__ == "__main__":
    unittest.main()
