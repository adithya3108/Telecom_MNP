from fastapi import APIRouter, Depends
from app.services.port_service import PortService
from app.core.dependencies import require_admin

router = APIRouter()
port_service = PortService()

@router.get("/reports")
async def get_reports(user: dict = Depends(require_admin)):
    requests = await port_service.get_all_requests()
    total = len(requests)
    approved = len([r for r in requests if r.status == "approved"])
    rejected = len([r for r in requests if r.status == "rejected"])
    return {"total_requests": total, "approved": approved, "rejected": rejected}