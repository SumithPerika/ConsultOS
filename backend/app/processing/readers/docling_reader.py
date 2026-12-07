from pathlib import Path

from docling.document_converter import DocumentConverter

from app.processing.readers.base import BaseDocumentReader


class DoclingReader(BaseDocumentReader):
    def extract_text(self, file_path: str) -> str:
        print(f"\n📄 Reading: {file_path}")

        path = Path(file_path)
        if path.suffix.lower() in {".txt", ".log", ".json", ".yaml", ".yml"}:
            text = path.read_text(encoding="utf-8", errors="ignore")
            print(f"✅ Extracted {len(text)} characters (plain text)")
            return text

        converter = DocumentConverter()
        result = converter.convert(file_path)

        print("✅ Conversion complete")

        markdown = result.document.export_to_markdown()

        print(f"✅ Extracted {len(markdown)} characters")

        return markdown
