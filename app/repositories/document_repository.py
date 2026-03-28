from app.core.database import database
from app.models.document_model import Document
from bson import ObjectId

class DocumentRepository:
    def __init__(self):
        self.collection = database.documents

    async def create_document(self, doc: Document):
        result = await self.collection.insert_one(doc.dict(by_alias=True))
        return str(result.inserted_id)

    async def get_documents_by_user(self, user_id: str):
        docs = []
        async for d in self.collection.find({"user_id": ObjectId(user_id)}):
            docs.append(Document(**d))
        return docs