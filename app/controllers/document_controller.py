from fastapi import APIRouter, Depends
from app.services.document_service import DocumentService
from app.schemas.document_schema import DocumentCreate
from app.core.dependencies import require_customer, require_agent

router = APIRouter()
doc_service = DocumentService()

@router.post("/")
async def upload_document(doc: DocumentCreate, user: dict = Depends(require_customer)):
    doc_id = await doc_service.upload_document(user["sub"], doc)
    return {"document_id": doc_id}

@router.get("/{user_id}")
async def get_user_documents(user_id: str, user: dict = Depends(require_agent)):
    docs = await doc_service.get_user_documents(user_id)
    return [doc.dict(by_alias=True) for doc in docs]