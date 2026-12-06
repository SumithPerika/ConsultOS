from google import genai
from google.genai import types

from app.core.config import settings
from app.providers.base_provider import BaseProvider


class GeminiProvider(BaseProvider):
    """Gemini provider backed by the unified google-genai SDK."""

    def __init__(self) -> None:
        api_key = settings.active_gemini_api_key

        if not api_key:
            raise ValueError(
                "GEMINI_API_KEY (or GOOGLE_API_KEY) is missing from .env"
            )

        self.client = genai.Client(api_key=api_key)

    def generate(self, prompt: str) -> str:
        response = self.client.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=prompt,
            config=types.GenerateContentConfig(
                temperature=settings.GEMINI_TEMPERATURE,
                max_output_tokens=settings.GEMINI_MAX_OUTPUT_TOKENS,
            ),
        )

        return response.text.strip() if response.text else ""
