from sqlalchemy.orm import Session

from app.ai.client import AIClient
from app.ai.parser import AIResponseParser
from app.ai.prompts import PromptLibrary
from app.models.knowledge_chunk import KnowledgeChunk
from app.services.requirement_service import RequirementService


class BusinessAnalystWorker:

    @staticmethod
    def process_chunk(
        db: Session,
        chunk: KnowledgeChunk,
    ) -> dict:

        print("=" * 80)
        print(f"📄 Processing Knowledge Chunk #{chunk.id}")
        print("=" * 80)

        # -------------------------------------------------
        # Build Prompt
        # -------------------------------------------------

        prompt = PromptLibrary.business_analyst_prompt(chunk)

        # -------------------------------------------------
        # AI Request
        # -------------------------------------------------

        ai = AIClient()

        print("🤖 Sending prompt to Gemini...")

        response = ai.generate(prompt)

        print("✅ Gemini response received.")

        # -------------------------------------------------
        # Parse AI Response
        # -------------------------------------------------

        parsed = AIResponseParser.parse_json(response)

        print("✅ AI JSON parsed successfully.")

        # -------------------------------------------------
        # Functional Requirements
        # -------------------------------------------------

        functional = RequirementService.create_many(
            db=db,
            project_id=chunk.project_id,
            knowledge_source_id=chunk.knowledge_source_id,
            requirements=parsed.get(
                "functional_requirements",
                [],
            ),
            requirement_type="functional",
            source="ai",
        )

        # -------------------------------------------------
        # Non-Functional Requirements
        # -------------------------------------------------

        non_functional = RequirementService.create_many(
            db=db,
            project_id=chunk.project_id,
            knowledge_source_id=chunk.knowledge_source_id,
            requirements=parsed.get(
                "non_functional_requirements",
                [],
            ),
            requirement_type="non_functional",
            source="ai",
        )

        created = len(functional) + len(non_functional)

        print(f"✅ {created} requirements stored.")

        print("=" * 80)

        return {
            "created": created,
            "project_summary": parsed.get(
                "project_summary",
                "",
            ),
            "stakeholders": parsed.get(
                "stakeholders",
                [],
            ),
            "business_goals": parsed.get(
                "business_goals",
                [],
            ),
            "assumptions": parsed.get(
                "assumptions",
                [],
            ),
            "constraints": parsed.get(
                "constraints",
                [],
            ),
            "risks": parsed.get(
                "risks",
                [],
            ),
        }