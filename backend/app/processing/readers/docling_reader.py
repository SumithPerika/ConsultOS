from docling.document_converter import DocumentConverter

from app.processing.readers.base import BaseDocumentReader


class DoclingReader(BaseDocumentReader):
    def extract_text(self, file_path: str) -> str:
        print(f"\n📄 Reading: {file_path}")

        converter = DocumentConverter()

        result = converter.convert(file_path)

        print("✅ Conversion complete")

        markdown = result.document.export_to_markdown()

        print(f"✅ Extracted {len(markdown)} characters")

        return markdown