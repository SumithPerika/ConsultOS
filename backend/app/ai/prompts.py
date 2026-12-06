from app.models.knowledge_chunk import KnowledgeChunk
from app.models.requirement import Requirement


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