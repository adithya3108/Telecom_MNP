import pytest
from app.services.operator_service import OperatorService
from app.schemas.operator_schema import OperatorCreate

@pytest.mark.asyncio
async def test_create_operator():
    service = OperatorService()
    op_data = OperatorCreate(name="TestOp", circle="TestCircle")
    op_id = await service.create_operator(op_data)
    assert op_id is not None