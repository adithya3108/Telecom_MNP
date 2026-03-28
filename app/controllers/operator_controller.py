from fastapi import APIRouter, Depends
from app.services.operator_service import OperatorService
from app.schemas.operator_schema import OperatorCreate
from app.core.dependencies import require_admin

router = APIRouter()
op_service = OperatorService()

@router.post("/")
async def create_operator(op: OperatorCreate, user: dict = Depends(require_admin)):
    op_id = await op_service.create_operator(op)
    return {"operator_id": op_id}

@router.get("/")
async def get_operators():
    operators = await op_service.get_all_operators()
    return [op.dict(by_alias=True) for op in operators]