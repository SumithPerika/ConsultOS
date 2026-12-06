from google import genai
from google.genai import types

from app.config.settings import settings


class AIClient:
    def __init__(self) -> None:
        self.client = genai.Client(
            api_key=settings.GEMINI_API_KEY,
        )

    def generate(
        self,
        prompt: str,
        *,
        temperature: float | None = None,
        max_output_tokens: int | None = None,
    ) -> str:

        response = self.client.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=prompt,
            config=types.GenerateContentConfig(
                temperature=(
                    temperature
                    if temperature is not None
                    else settings.GEMINI_TEMPERATURE
                ),
                max_output_tokens=(
                    max_output_tokens
                    if max_output_tokens is not None
                    else settings.GEMINI_MAX_OUTPUT_TOKENS
                ),
            ),
        )

        if response.text:
            return response.text.strip()

        return ""