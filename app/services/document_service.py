from app.repositories.document_repository import DocumentRepository
from app.schemas.document_schema import DocumentCreate
from app.models.document_model import Document
from bson import ObjectId

class DocumentService:
    def __init__(self):
        self.doc_repo = DocumentRepository()

    async def upload_document(self, user_id: str, doc_data: DocumentCreate):
        doc = Document(user_id=ObjectId(user_id), type=doc_data.type, file_url=doc_data.file_url)
        doc_id = await self.doc_repo.create_document(doc)
        return doc_id

    async def get_user_documents(self, user_id: str):
        return await self.doc_repo.get_documents_by_user(user_id)