import json
import re
from typing import Any


class AIResponseParser:
    @staticmethod
    def parse_json(response: str) -> dict[str, Any]:
        """
        Converts an AI response into a Python dictionary.

        Handles:
        - Markdown code fences
        - Extra whitespace
        - JSON parsing
        """

        if not response:
            raise ValueError("AI returned an empty response.")

        cleaned = response.strip()

        # Remove ```json
        cleaned = re.sub(
            r"^```json",
            "",
            cleaned,
            flags=re.IGNORECASE,
        )

        # Remove ```
        cleaned = re.sub(
            r"^```",
            "",
            cleaned,
            flags=re.IGNORECASE,
        )

        cleaned = re.sub(
            r"```$",
            "",
            cleaned,
        )

        cleaned = cleaned.strip()

        try:
            return json.loads(cleaned)

        except json.JSONDecodeError as error:
            raise ValueError(
                f"Invalid JSON returned by AI.\n\n{cleaned}"
            ) from error

    @staticmethod
    def ensure_list(
        data: dict,
        key: str,
    ) -> list:

        value = data.get(key)

        if isinstance(value, list):
            return value

        return []

    @staticmethod
    def ensure_string(
        data: dict,
        key: str,
    ) -> str:

        value = data.get(key)

        if isinstance(value, str):
            return value.strip()

        return ""