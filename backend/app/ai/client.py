from google import genai
from google.genai import errors, types

from app.config.settings import settings


class AIClient:
    def __init__(self) -> None:
        self.client = genai.Client(
            api_key=settings.GEMINI_API_KEY,
            http_options=types.HttpOptions(timeout=45_000),
        )

    def _generate_with_fallback(
        self,
        contents: object,
        config: types.GenerateContentConfig,
    ) -> str:
        models_to_try = [settings.GEMINI_MODEL]
        fallback = settings.GEMINI_FALLBACK_MODEL
        if fallback and fallback not in models_to_try:
            models_to_try.append(fallback)

        last_error: Exception | None = None
        for model_name in models_to_try:
            try:
                response = self.client.models.generate_content(
                    model=model_name,
                    contents=contents,
                    config=config,
                )
                return response.text.strip() if response.text else ""
            except errors.APIError as exc:
                last_error = exc
                if exc.code not in (404, 429, 500, 503):
                    raise

        if last_error is not None:
            raise last_error
        return ""

    def generate(
        self,
        prompt: str,
        *,
        temperature: float | None = None,
        max_output_tokens: int | None = None,
    ) -> str:
        config = types.GenerateContentConfig(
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
        )
        return self._generate_with_fallback(prompt, config)

    def transcribe_audio(
        self,
        audio_bytes: bytes,
        mime_type: str,
        project_name: str = "",
    ) -> str:
        prompt = (
            f"Transcribe this consulting discovery voice note or meeting recording"
            f"{f' for project {project_name}' if project_name else ''}. "
            "Return clean verbatim transcript text followed by key requirements or "
            "action points mentioned."
        )
        contents = [
            prompt,
            types.Part.from_bytes(
                data=audio_bytes,
                mime_type=mime_type,
            ),
        ]
        config = types.GenerateContentConfig(
            temperature=0.1,
            max_output_tokens=settings.GEMINI_MAX_OUTPUT_TOKENS,
        )
        return self._generate_with_fallback(contents, config)
