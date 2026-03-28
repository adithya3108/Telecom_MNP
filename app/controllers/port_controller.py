from fastapi import APIRouter, Depends, HTTPException
from app.services.port_service import PortService
from app.schemas.port_request_schema import PortRequestCreate
from app.core.dependencies import get_current_user, require_customer, require_agent, require_admin

router = APIRouter()
port_service = PortService()

@router.post("/")
async def create_port_request(request: PortRequestCreate, user: dict = Depends(require_customer)):
    req_id = await port_service.create_port_request(user["id"], request)
    return {"request_id": req_id}

@router.get("/my")
async def get_my_requests(user: dict = Depends(require_customer)):
    requests = await port_service.get_user_requests(user["id"])
    return [req.dict(by_alias=True) for req in requests]

@router.get("/")
async def get_all_requests(user: dict = Depends(require_admin)):
    requests = await port_service.get_all_requests()
    return requests

@router.put("/{req_id}/verify")
async def verify_request(req_id: str, user: dict = Depends(require_agent)):
    await port_service.verify_request(req_id)
    return {"message": "Verified"}

@router.put("/{req_id}/approve")
async def approve_request(req_id: str, user: dict = Depends(require_admin)):
    await port_service.approve_request(req_id)
    return {"message": "Approved"}

@router.put("/{req_id}/reject")
async def reject_request(req_id: str, user: dict = Depends(require_admin)):
    await port_service.reject_request(req_id)
    return {"message": "Rejected"}