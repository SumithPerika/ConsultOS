class KnowledgeChunker:
    DEFAULT_CHUNK_SIZE = 1200
    DEFAULT_OVERLAP = 200

    @staticmethod
    def split_text(
        text: str,
        chunk_size: int = DEFAULT_CHUNK_SIZE,
        overlap: int = DEFAULT_OVERLAP,
    ) -> list[str]:
        cleaned_text = text.strip()

        if not cleaned_text:
            return []

        if overlap >= chunk_size:
            raise ValueError("Overlap must be smaller than chunk size.")

        chunks: list[str] = []
        start = 0
        text_length = len(cleaned_text)

        while start < text_length:
            end = min(start + chunk_size, text_length)
            chunk = cleaned_text[start:end].strip()

            if chunk:
                chunks.append(chunk)

            if end >= text_length:
                break

            start = end - overlap

        return chunks