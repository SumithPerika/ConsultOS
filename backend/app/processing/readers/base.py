from abc import ABC, abstractmethod


class BaseDocumentReader(ABC):
    @abstractmethod
    def extract_text(self, file_path: str) -> str:
        pass