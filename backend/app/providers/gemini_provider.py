import google.generativeai as genai

from app.core.config import settings
from app.providers.base_provider import BaseProvider


class GeminiProvider(BaseProvider):

    def __init__(self):

        if not settings.GOOGLE_API_KEY:
            raise ValueError(
                "GOOGLE_API_KEY is missing from .env"
            )

        genai.configure(
            api_key=settings.GOOGLE_API_KEY,
        )

        self.model = genai.GenerativeModel(
            settings.GEMINI_MODEL,
        )

    def generate(
        self,
        prompt: str,
    ) -> str:

        response = self.model.generate_content(
            prompt,
        )

        return response.text