from app.processing.readers.base import BaseDocumentReader
from app.processing.readers.docling_reader import DoclingReader


class DocumentReaderFactory:
    @staticmethod
    def get_reader() -> BaseDocumentReader:
        return DoclingReader()