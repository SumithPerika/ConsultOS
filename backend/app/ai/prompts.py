from app.models.epic import Epic
from app.models.knowledge_chunk import KnowledgeChunk
from app.models.project import Project
from app.models.requirement import Requirement


DELIVERABLE_INSTRUCTIONS: dict[str, str] = {
    "brd": (
        "Produce an executive-ready Business Requirements Document (BRD) covering: "
        "Executive Summary, Business Objectives & Success Metrics, Stakeholders, "
        "Scope (In-Scope / Out-of-Scope), Business Requirements, Assumptions, Constraints, and Risks."
    ),
    "prd": (
        "Produce a structured Product Requirements Document (PRD) covering: "
        "Product Vision & Goals, Target Personas, Core Capabilities & Epics, "
        "Functional & Non-Functional Requirements, Acceptance Criteria, and Release Priorities."
    ),
    "srs": (
        "Produce a formal Software Requirements Specification (SRS) covering: "
        "System Overview, External Interfaces, Detailed Functional Specifications, "
        "Non-Functional Requirements (Security, Performance, Reliability), Data Requirements, and Traceability."
    ),
    "architecture": (
        "Produce a Solution Architecture blueprint covering: "
        "Architecture Principles, High-Level System Components, Data & Storage Model, "
        "API & Integration Contracts, Security & Auth Boundaries, Scalability & Deployment Topology."
    ),
    "userStories": (
        "Produce implementation-ready Agile Epics & User Stories formatted as: "
        "Epic grouping, Story ID, As a <role> / I want <goal> / So that <value>, "
        "Priority, and testable Acceptance Criteria (Given/When/Then)."
    ),
    "uiFlows": (
        "Produce Functional UI Logic Flows covering: "
        "Information Architecture, Primary User Journeys, Screen-by-Screen State Transitions, "
        "Validation & Error States, and Edge-Case Handling."
    ),
    "testCases": (
        "Produce a comprehensive QA Test Matrix & Test Cases covering: "
        "Test Strategy, Test Case ID, Linked Requirement/Epic, Preconditions, "
        "Test Steps, Expected Results, and Negative/Boundary Scenarios."
    ),
}


class PromptLibrary:

    @staticmethod
    def business_analyst_prompt(
        chunk: KnowledgeChunk,
    ) -> str:

        return f"""
You are a Senior Business Analyst with 15+ years of experience in Enterprise Software Consulting.

Your responsibility is to analyze the provided document chunk and extract business requirements.

You MUST return VALID JSON ONLY.

Do NOT explain anything.

Do NOT use markdown.

Do NOT wrap JSON inside ```.

========================
DOCUMENT CHUNK
========================

{chunk.content}

========================
RETURN THIS JSON FORMAT
========================

{{
    "project_summary": "",
    "stakeholders": [],
    "business_goals": [],

    "functional_requirements": [
        {{
            "title": "",
            "description": "",
            "priority": "High"
        }}
    ],

    "non_functional_requirements": [
        {{
            "title": "",
            "description": "",
            "priority": "Medium"
        }}
    ],

    "assumptions": [],
    "constraints": [],
    "risks": []
}}

Rules:

1. Return ONLY JSON.
2. Every requirement must be concise.
3. Do not invent information.
4. If something is not present, return an empty list.
5. Priority must be:
   - High
   - Medium
   - Low
6. Project summary should be one paragraph.
7. Ignore headers, page numbers and formatting artifacts.
8. Do not hallucinate.
9. Extract only information explicitly supported by the document.
"""

    @staticmethod
    def epic_generation_prompt(
        requirements: list[Requirement],
    ) -> str:

        requirements_text = "\n\n".join(
            f"""
Requirement ID: {requirement.id}
Type: {requirement.requirement_type}
Title: {requirement.title}
Priority: {requirement.priority}
Description: {requirement.description}
""".strip()
            for requirement in requirements
        )

        return f"""
You are a Senior Business Analyst and Enterprise Solution Consultant.

You are given a consolidated set of business requirements from a software project.

Your task is to group these requirements into meaningful business Epics.

An Epic represents a major business capability or functional area.

IMPORTANT:

- Do NOT create an Epic for every requirement.
- Multiple related requirements should belong to the same Epic.
- Do NOT invent capabilities that are not supported by the requirements.
- Every requirement should ideally belong to exactly one Epic.
- Keep Epics business-oriented.
- Avoid overly technical Epic names.
- Do not duplicate Epics.
- Use concise titles.
- Preserve the intent of the requirements.

Return VALID JSON ONLY.

Do NOT use markdown.
Do NOT wrap JSON in code fences.
Do NOT include explanations.

========================
REQUIREMENTS
========================

{requirements_text}

========================
RETURN THIS JSON FORMAT
========================

{{
    "epics": [
        {{
            "title": "",
            "description": "",
            "priority": "High",
            "ai_confidence": 0,
            "requirement_ids": []
        }}
    ]
}}

RULES:

1. Return ONLY JSON.
2. Every Epic must contain at least one requirement ID.
3. requirement_ids must contain only IDs from the provided requirements.
4. Do not invent requirement IDs.
5. Do not duplicate requirement IDs unnecessarily.
6. Epic titles must represent business capabilities.
7. Epic descriptions should summarize the business capability.
8. Priority must be High, Medium, or Low.
9. ai_confidence must be an integer from 0 to 100.
10. Prefer a smaller number of meaningful Epics over many tiny Epics.
"""

    @staticmethod
    def discovery_synthesis_prompt(
        project: Project,
        context_text: str,
        existing_requirements: list[Requirement],
    ) -> str:
        existing_titles = ", ".join(
            req.title for req in existing_requirements[:40]
        ) or "None yet"

        return f"""
You are a Senior Business Analyst running project discovery for an enterprise consulting engagement.

Analyze the project context below and return VALID JSON ONLY (no markdown, no code fences).

========================
PROJECT METADATA
========================
Project Name: {project.project_name}
Client: {project.client_name}
Industry: {project.industry}
Description: {project.description}
Discovery Method: {project.discovery_method or "Not specified"}
Discovery Notes: {project.discovery_notes or "None provided"}
Timeline: {project.timeline or "Not specified"}
Priority: {project.priority or "Not specified"}
Existing Requirement Titles: {existing_titles}

========================
KNOWLEDGE CONTEXT
========================
{context_text or "No uploaded document chunks yet; rely on project metadata and discovery notes."}

========================
RETURN THIS JSON FORMAT
========================
{{
    "project_summary": "Concise executive summary of current discovery state.",
    "insights": [
        {{
            "type": "Risk",
            "title": "",
            "description": ""
        }}
    ],
    "clarification_questions": [
        {{
            "question": "",
            "rationale": ""
        }}
    ],
    "requirements": [
        {{
            "title": "",
            "description": "",
            "requirement_type": "functional",
            "priority": "medium"
        }}
    ]
}}

Rules:
1. Return ONLY valid JSON.
2. insight.type MUST be one of: "Risk", "Warning", "Suggestion", "Missing Information".
3. requirement_type MUST be "functional" or "non_functional".
4. priority MUST be "high", "medium", or "low".
5. Do not duplicate Existing Requirement Titles; only propose new requirements if missing.
6. Provide 3-6 actionable insights and 3-5 high-value clarification questions.
"""

    @staticmethod
    def deliverable_generation_prompt(
        project: Project,
        deliverable_key: str,
        deliverable_title: str,
        assigned_agent: str,
        requirements: list[Requirement],
        epics: list[Epic],
    ) -> str:
        guidance = DELIVERABLE_INSTRUCTIONS.get(
            deliverable_key,
            f"Produce a thorough consulting deliverable for {deliverable_title}.",
        )

        epics_block = "\n".join(
            f"- [{epic.priority.upper()}] {epic.title}: {epic.description}"
            for epic in epics
        ) or "No epics generated yet."

        reqs_block = "\n".join(
            f"- (#{req.id} | {req.requirement_type} | {req.priority} | {req.status}) "
            f"{req.title}: {req.description}"
            for req in requirements[:80]
        ) or "No requirements captured yet; base scope on project description and discovery notes."

        return f"""
You are the ConsultOS {assigned_agent}.
Your task is to author the "{deliverable_title}" for the project below in clean, well-structured Markdown.

========================
PROJECT OVERVIEW
========================
Project Name: {project.project_name}
Client: {project.client_name}
Industry: {project.industry}
Description: {project.description}
Discovery Notes: {project.discovery_notes or "None"}
Timeline: {project.timeline or "Not specified"}
Team Size: {project.team_size or "Not specified"}
Priority: {project.priority or "Not specified"}

========================
PROJECT EPICS
========================
{epics_block}

========================
PROJECT REQUIREMENTS ({len(requirements)} total)
========================
{reqs_block}

========================
DELIVERABLE INSTRUCTIONS
========================
{guidance}

Formatting Rules:
1. Return clean Markdown starting with a `# {deliverable_title}` heading.
2. Reference the project's actual requirements and epics where applicable.
3. Do not invent contradictory client facts; highlight assumptions clearly if details are missing.
"""
